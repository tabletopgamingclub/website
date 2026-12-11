import { AppError } from "../../errors/app-error.js";
import { prisma } from "../../lib/prisma.js";

export interface ActivePenaltySummary {
  id: string;
  reason: string;
  startsAt: string;
  endsAt: string;
  appliedById: string;
}

const dateTimeFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeStyle: "short",
});

export function createPenaltiesService() {
  return {
    async getActivePenaltyForUser(userId: string): Promise<ActivePenaltySummary | null> {
      const now = new Date();
      const penalty = await prisma.penalty.findFirst({
        where: {
          userId,
          revokedAt: null,
          endsAt: { gt: now },
        },
        orderBy: { endsAt: "desc" },
      });

      if (!penalty) return null;

      return {
        id: penalty.id,
        reason: penalty.reason,
        startsAt: penalty.startsAt.toISOString(),
        endsAt: penalty.endsAt.toISOString(),
        appliedById: penalty.appliedById,
      };
    },

    async assertUserCanCreateActivity(userId: string): Promise<void> {
      const active = await this.getActivePenaltyForUser(userId);
      if (active) {
        const until = dateTimeFormatter.format(new Date(active.endsAt));
        throw new AppError(
          403,
          "USER_PENALIZED",
          `No podés crear actividades porque tenés una sanción activa hasta el ${until}. Motivo: ${active.reason}`,
        );
      }
    },

    async applyPenalty(input: {
      targetUserId: string;
      appliedById: string;
      reason: string;
      durationDays: number;
    }): Promise<ActivePenaltySummary> {
      const targetUser = await prisma.user.findUnique({ where: { id: input.targetUserId } });
      if (!targetUser) {
        throw new AppError(404, "USER_NOT_FOUND", "El usuario indicado no existe.");
      }

      if (targetUser.role === "ADMIN") {
        throw new AppError(400, "CANNOT_PENALIZE_ADMIN", "No se puede sancionar a un administrador.");
      }

      const startsAt = new Date();
      const endsAt = new Date(startsAt.getTime() + input.durationDays * 24 * 60 * 60 * 1000);

      const penalty = await prisma.penalty.create({
        data: {
          userId: input.targetUserId,
          appliedById: input.appliedById,
          reason: input.reason,
          startsAt,
          endsAt,
        },
      });

      return {
        id: penalty.id,
        reason: penalty.reason,
        startsAt: penalty.startsAt.toISOString(),
        endsAt: penalty.endsAt.toISOString(),
        appliedById: penalty.appliedById,
      };
    },

    async revokePenalty(targetUserId: string, penaltyId: string): Promise<void> {
      const penalty = await prisma.penalty.findFirst({
        where: {
          id: penaltyId,
          userId: targetUserId,
          revokedAt: null,
        },
      });

      if (!penalty) {
        throw new AppError(404, "PENALTY_NOT_FOUND", "La sanción no existe o ya fue levantada.");
      }

      await prisma.penalty.update({
        where: { id: penalty.id },
        data: { revokedAt: new Date() },
      });
    },
  };
}