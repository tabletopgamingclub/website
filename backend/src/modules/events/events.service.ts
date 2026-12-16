import { AppError } from "../../errors/app-error.js";
import type { CreateEventInput, EventDetail, EventSummary } from "./event.js";
import type { EventRepository } from "./event.repository.js";

export function createEventsService(events: EventRepository) {
  return {
    createEvent(authorId: string, input: CreateEventInput): Promise<EventSummary> {
      return events.create(authorId, input);
    },

    listEvents(): Promise<EventSummary[]> {
      return events.listAll();
    },

    async getEventDetail(id: string): Promise<EventDetail> {
      const event = await events.findDetail(id);

      if (!event) {
        throw new AppError(404, "EVENT_NOT_FOUND", "El evento no existe.");
      }

      return event;
    },
  };
}
