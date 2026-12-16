import type { CreateEventInput, EventDetail, EventListFilter, EventSummary } from "./event.js";

export interface EventRepository {
  create(authorId: string, input: CreateEventInput): Promise<EventSummary>;
  list(filter: EventListFilter): Promise<EventDetail[]>;
  findDetail(id: string): Promise<EventDetail | null>;
}
