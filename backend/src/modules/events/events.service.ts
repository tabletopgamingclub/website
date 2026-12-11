import { prisma } from "../../lib/prisma.js";

export interface CreateEventInput {
  title: string;
  description: string | null;
  date: Date;
}

export interface EventSummary {
  id: string;
  title: string;
  description: string | null;
  date: Date;
  createdAt: Date;
  author: { id: string; name: string };
}

const eventSelect = {
  id: true,
  title: true,
  description: true,
  date: true,
  createdAt: true,
  author: { select: { id: true, name: true } },
} as const;

export function createEvent(authorId: string, input: CreateEventInput): Promise<EventSummary> {
  return prisma.event.create({
    data: {
      title: input.title,
      description: input.description,
      date: input.date,
      authorId,
    },
    select: eventSelect,
  });
}

export function listEvents(): Promise<EventSummary[]> {
  return prisma.event.findMany({
    select: eventSelect,
    orderBy: { date: "asc" },
  });
}
