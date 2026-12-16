import type { CreateEventInput, EventDetail, EventSummary } from "./event.js";

export interface EventRepository {
  create(authorId: string, input: CreateEventInput): Promise<EventSummary>;
  listAll(): Promise<EventSummary[]>;
  findDetail(id: string): Promise<EventDetail | null>;
}
