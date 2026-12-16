import type { PrismaClient } from "../../generated/prisma/client.js";
import type { CreateEventInput, EventDetail, EventSummary, LinkedActivity } from "./event.js";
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

  async listAll(): Promise<EventSummary[]> {
    return this.prisma.event.findMany({
      select: EVENT_SELECT,
      orderBy: { date: "asc" },
    });
  }

  async findDetail(id: string): Promise<EventDetail | null> {
    const event = await this.prisma.event.findUnique({
      where: { id },
      select: {
        ...EVENT_SELECT,
        activities: {
          select: {
            activity: {
              select: { id: true, title: true, description: true, ownerId: true },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!event) {
      return null;
    }

    const { activities: links, ...summary } = event;
    const ownerIds = [...new Set(links.map(({ activity }) => activity.ownerId))];
    const owners = await this.prisma.user.findMany({
      where: { id: { in: ownerIds } },
      select: { id: true, name: true },
    });
    const ownerNames = new Map(owners.map((owner) => [owner.id, owner.name]));

    const activities: LinkedActivity[] = links.map(({ activity }) => ({
      id: activity.id,
      title: activity.title,
      description: activity.description,
      owner: { name: ownerNames.get(activity.ownerId) ?? "Miembro del club" },
    }));

    return { ...summary, activities };
  }
}
