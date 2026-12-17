import { AppError } from "../../errors/app-error.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type {
  CreateEventInput,
  EventDateRange,
  EventDetail,
  EventListScope,
  EventSummary,
  UpdateEventInput,
} from "./event.js";
import { startOfClubDay } from "./club-time.js";
import type { EventRepository } from "./event.repository.js";

export function createEventsService(events: EventRepository) {
  return {
    createEvent(authorId: string, input: CreateEventInput): Promise<EventSummary> {
      return events.create(authorId, input);
    },

    listEvents(
      scope: EventListScope,
      pagination: PaginationParams,
      now = new Date(),
    ): Promise<PaginatedResult<EventDetail>> {
      return events.list(scope === "upcoming" ? { from: startOfClubDay(now) } : {}, pagination);
    },

    listEventsInRange(
      range: EventDateRange,
      pagination: PaginationParams,
    ): Promise<PaginatedResult<EventDetail>> {
      return events.list(range, pagination);
    },

    async getEventDetail(id: string): Promise<EventDetail> {
      const event = await events.findDetail(id);

      if (!event) {
        throw new AppError(404, "EVENT_NOT_FOUND", "El evento no existe.");
      }

      return event;
    },

    async updateEvent(id: string, input: UpdateEventInput): Promise<EventDetail> {
      const event = await events.update(id, input);

      if (!event) {
        throw new AppError(404, "EVENT_NOT_FOUND", "El evento no existe.");
      }

      return event;
    },

    async deleteEvent(id: string): Promise<void> {
      const deleted = await events.delete(id);

      if (!deleted) {
        throw new AppError(404, "EVENT_NOT_FOUND", "El evento no existe.");
      }
    },
  };
}
