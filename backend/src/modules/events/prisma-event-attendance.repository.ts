import type { PrismaClient } from "../../generated/prisma/client.js";
import { AlreadyAttendingError, AttendanceEventNotFoundError } from "./event-attendance.errors.js";
import type { EventAttendee } from "./event-attendance.js";
import type { EventAttendanceRepository } from "./event-attendance.repository.js";

type AttendanceClient = Pick<PrismaClient, "eventAttendance">;

function hasPrismaCode(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

export class PrismaEventAttendanceRepository implements EventAttendanceRepository {
  constructor(private readonly prisma: AttendanceClient) {}

  async add(eventId: string, userId: string): Promise<void> {
    try {
      await this.prisma.eventAttendance.create({
        data: { eventId, userId },
        select: { eventId: true },
      });
    } catch (error) {
      if (hasPrismaCode(error, "P2002")) {
        throw new AlreadyAttendingError();
      }

      if (hasPrismaCode(error, "P2003")) {
        throw new AttendanceEventNotFoundError();
      }

      throw error;
    }
  }

  async remove(eventId: string, userId: string): Promise<boolean> {
    const { count } = await this.prisma.eventAttendance.deleteMany({
      where: { eventId, userId },
    });

    return count > 0;
  }

  async exists(eventId: string, userId: string): Promise<boolean> {
    const attendance = await this.prisma.eventAttendance.findUnique({
      where: { eventId_userId: { eventId, userId } },
      select: { eventId: true },
    });

    return attendance !== null;
  }

  countByEvent(eventId: string): Promise<number> {
    return this.prisma.eventAttendance.count({ where: { eventId } });
  }

  async listAttendees(eventId: string): Promise<EventAttendee[]> {
    const rows = await this.prisma.eventAttendance.findMany({
      where: { eventId },
      select: {
        createdAt: true,
        user: { select: { id: true, name: true, username: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return rows.map(({ createdAt, user }) => ({ ...user, signedUpAt: createdAt }));
  }
}
