import type { CreateEventInput, EventSummary } from "./event.js";

export interface EventRepository {
  create(authorId: string, input: CreateEventInput): Promise<EventSummary>;
  listAll(): Promise<EventSummary[]>;
}
