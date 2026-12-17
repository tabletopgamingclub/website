import { AppError } from "../../errors/app-error.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type {
  CreateEventInput,
  EventDetail,
  EventListScope,
  EventSummary,
  UpdateEventInput,
} from "./event.js";
import type { EventRepository } from "./event.repository.js";

const CLUB_TIME_ZONE = "America/Argentina/San_Luis";

const clubDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: CLUB_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function startOfClubDay(now: Date): Date {
  return new Date(`${clubDateFormatter.format(now)}T00:00:00.000Z`);
}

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
