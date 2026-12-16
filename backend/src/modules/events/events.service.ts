import type { CreateEventInput, EventSummary } from "./event.js";
import type { EventRepository } from "./event.repository.js";

export function createEventsService(events: EventRepository) {
  return {
    createEvent(authorId: string, input: CreateEventInput): Promise<EventSummary> {
      return events.create(authorId, input);
    },

    listEvents(): Promise<EventSummary[]> {
      return events.listAll();
    },
  };
}
