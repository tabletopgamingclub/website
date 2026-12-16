import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type { CreateEventInput, EventDetail, EventListFilter, EventSummary } from "./event.js";

export interface EventRepository {
  create(authorId: string, input: CreateEventInput): Promise<EventSummary>;
  list(
    filter: EventListFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<EventDetail>>;
  findDetail(id: string): Promise<EventDetail | null>;
}
