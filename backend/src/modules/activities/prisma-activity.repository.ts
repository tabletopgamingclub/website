import type { PrismaClient } from "../../generated/prisma/client.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import {
  ActivityAlreadyLinkedError,
  ActivityNotFoundError,
  ActivityNotLinkedError,
  LinkedEventNotFoundError,
} from "./activity.errors.js";
import type {
  Activity,
  ActivityGlossaryTerm,
  ActivityOwner,
  ActivityWithOwner,
  CreateActivityData,
  UpdateActivityData,
} from "./activity.js";
import type { ActivityRepository } from "./activity.repository.js";

type ActivityClient = Pick<PrismaClient, "activity" | "eventActivity" | "user">;

const ACTIVITY_SELECT = {
  id: true,
  title: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  glossaryTerms: {
    select: { term: { select: { id: true, slug: true, term: true } } },
    orderBy: { term: { slug: "asc" } },
  },
} as const;

interface ActivityRow {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  glossaryTerms: { term: ActivityGlossaryTerm }[];
}

function toTermLinks(termIds: string[]) {
  return termIds.map((termId) => ({ termId }));
}

function hasPrismaCode(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

function toActivity(row: ActivityRow): Activity {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    glossaryTerms: row.glossaryTerms.map((link) => link.term),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaActivityRepository implements ActivityRepository {
  constructor(private readonly prisma: ActivityClient) {}

  async create(ownerId: string, data: CreateActivityData): Promise<Activity> {
    const activity = await this.prisma.activity.create({
      data: {
        ownerId,
        title: data.title,
        description: data.description,
        glossaryTerms: { create: toTermLinks(data.glossaryTermIds ?? []) },
      },
      select: ACTIVITY_SELECT,
    });

    return toActivity(activity);
  }

  async listByOwner(ownerId: string): Promise<Activity[]> {
    const activities = await this.prisma.activity.findMany({
      where: { ownerId },
      select: ACTIVITY_SELECT,
      orderBy: { createdAt: "desc" },
    });

    return activities.map(toActivity);
  }

  async listAll(pagination: PaginationParams): Promise<PaginatedResult<ActivityWithOwner>> {
    const [rows, total] = await Promise.all([
      this.prisma.activity.findMany({
        select: { ...ACTIVITY_SELECT, ownerId: true },
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        take: pagination.limit,
        skip: pagination.offset,
      }),
      this.prisma.activity.count(),
    ]);
    const owners = await this.findOwners(rows.map((row) => row.ownerId));

    return {
      items: rows.map((row) => ({
        ...toActivity(row),
        owner: owners.get(row.ownerId) ?? { id: row.ownerId, name: "", username: "" },
      })),
      total,
    };
  }

  async findOwnerId(activityId: string): Promise<string | null> {
    const activity = await this.prisma.activity.findUnique({
      where: { id: activityId },
      select: { ownerId: true },
    });

    return activity?.ownerId ?? null;
  }

  async update(activityId: string, data: UpdateActivityData): Promise<Activity> {
    try {
      const activity = await this.prisma.activity.update({
        where: { id: activityId },
        data: {
          title: data.title,
          description: data.description,
          glossaryTerms:
            data.glossaryTermIds === undefined
              ? undefined
              : { deleteMany: {}, create: toTermLinks(data.glossaryTermIds) },
        },
        select: ACTIVITY_SELECT,
      });

      return toActivity(activity);
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        throw new ActivityNotFoundError();
      }

      throw error;
    }
  }

  async delete(activityId: string): Promise<boolean> {
    const { count } = await this.prisma.activity.deleteMany({
      where: { id: activityId },
    });

    return count > 0;
  }

  async linkToEvent(activityId: string, eventId: string): Promise<void> {
    try {
      await this.prisma.eventActivity.create({
        data: { activityId, eventId },
        select: { activityId: true },
      });
    } catch (error) {
      if (hasPrismaCode(error, "P2002")) {
        throw new ActivityAlreadyLinkedError();
      }

      if (hasPrismaCode(error, "P2003")) {
        throw new LinkedEventNotFoundError();
      }

      throw error;
    }
  }

  async unlinkFromEvent(activityId: string, eventId: string): Promise<void> {
    const { count } = await this.prisma.eventActivity.deleteMany({
      where: { activityId, eventId },
    });

    if (count === 0) {
      throw new ActivityNotLinkedError();
    }
  }

  private async findOwners(ownerIds: string[]): Promise<Map<string, ActivityOwner>> {
    const uniqueIds = [...new Set(ownerIds)];

    if (uniqueIds.length === 0) {
      return new Map();
    }

    const users = await this.prisma.user.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true, name: true, username: true },
    });

    return new Map(users.map((user) => [user.id, user]));
  }
}
