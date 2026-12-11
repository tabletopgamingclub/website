import type { PrismaClient } from "../../generated/prisma/client.js";
import type { CreateEventInput, EventSummary } from "./event.js";
import type { EventRepository } from "./event.repository.js";

type EventClient = Pick<PrismaClient, "event">;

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
}
