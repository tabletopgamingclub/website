import type { PrismaClient } from "../../generated/prisma/client.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type {
  CreateEventInput,
  EventDetail,
  EventListFilter,
  EventSummary,
  LinkedActivity,
  UpdateEventInput,
} from "./event.js";
import type { EventRepository } from "./event.repository.js";

type EventClient = Pick<PrismaClient, "event" | "user">;

const EVENT_SELECT = {
  id: true,
  title: true,
  description: true,
  date: true,
  createdAt: true,
  author: { select: { id: true, name: true } },
} as const;

const EVENT_DETAIL_SELECT = {
  ...EVENT_SELECT,
  activities: {
    select: {
      activity: {
        select: {
          id: true,
          title: true,
          description: true,
          ownerId: true,
          glossaryTerms: {
            select: { term: { select: { id: true, slug: true, term: true } } },
            orderBy: { term: { slug: "asc" } },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  },
  _count: { select: { attendances: true } },
} as const;

interface ActivityLinkRow {
  activity: {
    id: string;
    title: string;
    description: string;
    ownerId: string;
    glossaryTerms: { term: { id: string; slug: string; term: string } }[];
  };
}

type EventDetailRow = EventSummary & {
  activities: ActivityLinkRow[];
  _count: { attendances: number };
};

export class PrismaEventRepository implements EventRepository {
  constructor(private readonly prisma: EventClient) {}

  async create(authorId: string, input: CreateEventInput): Promise<EventSummary> {
    return this.prisma.event.create({
      data: {
        title: input.title,
        description: input.description,
        date: input.date,
        authorId,
      },
      select: EVENT_SELECT,
    });
  }

  async list(
    filter: EventListFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<EventDetail>> {
    const where =
      filter.from || filter.to ? { date: { gte: filter.from, lt: filter.to } } : undefined;

    const [events, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        select: EVENT_DETAIL_SELECT,
        orderBy: [{ date: "asc" }, { id: "asc" }],
        take: pagination.limit,
        skip: pagination.offset,
      }),
      this.prisma.event.count({ where }),
    ]);

    const ownerNames = await this.findOwnerNames(events.flatMap((event) => event.activities));

    return {
      items: events.map((event) => toEventDetail(event, ownerNames)),
      total,
    };
  }

  async findDetail(id: string): Promise<EventDetail | null> {
    const event = await this.prisma.event.findUnique({
      where: { id },
      select: EVENT_DETAIL_SELECT,
    });

    if (!event) {
      return null;
    }

    const ownerNames = await this.findOwnerNames(event.activities);

    return toEventDetail(event, ownerNames);
  }

  async findDate(id: string): Promise<Date | null> {
    const event = await this.prisma.event.findUnique({ where: { id }, select: { date: true } });

    return event?.date ?? null;
  }

  async update(id: string, input: UpdateEventInput): Promise<EventDetail | null> {
    const data = {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.date !== undefined ? { date: input.date } : {}),
    };

    const { count } = await this.prisma.event.updateMany({ where: { id }, data });

    if (count === 0) {
      return null;
    }

    return this.findDetail(id);
  }

  async delete(id: string): Promise<boolean> {
    const { count } = await this.prisma.event.deleteMany({ where: { id } });

    return count > 0;
  }

  private async findOwnerNames(links: ActivityLinkRow[]): Promise<Map<string, string>> {
    const ownerIds = [...new Set(links.map(({ activity }) => activity.ownerId))];

    if (ownerIds.length === 0) {
      return new Map();
    }

    const owners = await this.prisma.user.findMany({
      where: { id: { in: ownerIds } },
      select: { id: true, name: true },
    });

    return new Map(owners.map((owner) => [owner.id, owner.name]));
  }
}

function toEventDetail(event: EventDetailRow, ownerNames: Map<string, string>): EventDetail {
  const { activities: links, _count: counts, ...summary } = event;

  const activities: LinkedActivity[] = links.map(({ activity }) => ({
    id: activity.id,
    title: activity.title,
    description: activity.description,
    glossaryTerms: activity.glossaryTerms.map((link) => link.term),
    owner: { name: ownerNames.get(activity.ownerId) ?? "Miembro del club" },
  }));

  return { ...summary, activities, attendeesCount: counts.attendances };
}
