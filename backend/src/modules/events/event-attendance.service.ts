import { AppError } from "../../errors/app-error.js";
import { logger } from "../../lib/logger.js";
import { startOfClubDay } from "./club-time.js";
import { AlreadyAttendingError, AttendanceEventNotFoundError } from "./event-attendance.errors.js";
import type { EventAttendee } from "./event-attendance.js";
import type { EventAttendanceRepository } from "./event-attendance.repository.js";
import type { EventRepository } from "./event.repository.js";

function eventNotFoundError(): AppError {
  return new AppError(404, "EVENT_NOT_FOUND", "El evento no existe.");
}

export interface AttendanceNotifier {
  attendanceChanged(eventId: string, count: number): void;
}

export function createEventAttendanceService(
  attendances: EventAttendanceRepository,
  events: Pick<EventRepository, "findDate">,
  notifier: AttendanceNotifier,
) {
  async function notifyAttendanceChanged(eventId: string): Promise<void> {
    try {
      notifier.attendanceChanged(eventId, await attendances.countByEvent(eventId));
    } catch (error) {
      logger.warn({ err: error, eventId }, "No se pudo avisar el cambio de asistencia");
    }
  }

  async function findEventDate(eventId: string): Promise<Date> {
    const date = await events.findDate(eventId);

    if (!date) {
      throw eventNotFoundError();
    }

    return date;
  }

  async function assertEventIsOpen(eventId: string, now: Date): Promise<void> {
    const date = await findEventDate(eventId);

    if (date < startOfClubDay(now)) {
      throw new AppError(
        409,
        "EVENT_FINISHED",
        "El evento ya pasó; no se puede cambiar la asistencia.",
      );
    }
  }

  return {
    async isAttending(userId: string, eventId: string): Promise<boolean> {
      await findEventDate(eventId);

      return attendances.exists(eventId, userId);
    },

    async attend(userId: string, eventId: string, now = new Date()): Promise<void> {
      await assertEventIsOpen(eventId, now);

      try {
        await attendances.add(eventId, userId);
      } catch (error) {
        if (error instanceof AlreadyAttendingError) {
          throw new AppError(409, "ALREADY_ATTENDING", "Ya estás anotado a este evento.");
        }

        if (error instanceof AttendanceEventNotFoundError) {
          throw eventNotFoundError();
        }

        throw error;
      }

      await notifyAttendanceChanged(eventId);
    },

    async leave(userId: string, eventId: string, now = new Date()): Promise<void> {
      await assertEventIsOpen(eventId, now);

      const removed = await attendances.remove(eventId, userId);

      if (!removed) {
        throw new AppError(404, "NOT_ATTENDING", "No estabas anotado a este evento.");
      }

      await notifyAttendanceChanged(eventId);
    },

    async listAttendees(eventId: string): Promise<EventAttendee[]> {
      await findEventDate(eventId);

      return attendances.listAttendees(eventId);
    },
  };
}
