import type { PrismaClient } from "../../generated/prisma/client.js";
import type { Activity, CreateActivityData } from "./activity.js";
import type { ActivityRepository } from "./activity.repository.js";

type ActivityClient = Pick<PrismaClient, "activity">;

const ACTIVITY_SELECT = {
  id: true,
  title: true,
  description: true,
  createdAt: true,
  updatedAt: true,
} as const;

function toActivity(row: Activity): Activity {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaActivityRepository implements ActivityRepository {
  constructor(private readonly prisma: ActivityClient) {}

  async create(ownerId: string, data: CreateActivityData): Promise<Activity> {
    const activity = await this.prisma.activity.create({
      data: { ownerId, title: data.title, description: data.description },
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
}
