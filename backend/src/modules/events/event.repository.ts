import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type {
  CreateEventInput,
  EventDetail,
  EventListFilter,
  EventSummary,
  UpdateEventInput,
} from "./event.js";

export interface EventRepository {
  create(authorId: string, input: CreateEventInput): Promise<EventSummary>;
  list(
    filter: EventListFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<EventDetail>>;
  findDetail(id: string): Promise<EventDetail | null>;
  findDate(id: string): Promise<Date | null>;
  update(id: string, input: UpdateEventInput): Promise<EventDetail | null>;
  delete(id: string): Promise<boolean>;
}
