import type { EventAttendee } from "./event-attendance.js";

export interface EventAttendanceRepository {
  add(eventId: string, userId: string): Promise<void>;
  remove(eventId: string, userId: string): Promise<boolean>;
  exists(eventId: string, userId: string): Promise<boolean>;
  countByEvent(eventId: string): Promise<number>;
  listAttendees(eventId: string): Promise<EventAttendee[]>;
}
