import { AppError } from "../../errors/app-error.js";
import { ROLES } from "../../lib/roles.js";
import type { UserRepository } from "../users/user.repository.js";
import { PenaltyApplicantNotFoundError, PenaltyUserNotFoundError } from "./penalty.errors.js";
import type { Penalty } from "./penalty.js";
import type { PenaltyRepository } from "./penalty.repository.js";

export interface ActivePenaltySummary {
  id: string;
  reason: string;
  startsAt: string;
  endsAt: string;
  appliedById: string;
}

export interface ApplyPenaltyCommand {
  targetUserId: string;
  appliedById: string;
  reason: string;
  durationDays: number;
}

export interface PenaltiesService {
  getActivePenaltyForUser(userId: string): Promise<ActivePenaltySummary | null>;
  assertUserCanManageActivities(userId: string): Promise<void>;
  applyPenalty(input: ApplyPenaltyCommand): Promise<ActivePenaltySummary>;
  revokePenalty(targetUserId: string, penaltyId: string): Promise<void>;
}

function userNotFoundError(): AppError {
  return new AppError(404, "USER_NOT_FOUND", "El usuario indicado no existe.");
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const dateTimeFormatter = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/San_Luis",
  dateStyle: "long",
  timeStyle: "short",
});

function toActivePenaltySummary(penalty: Penalty): ActivePenaltySummary {
  return {
    id: penalty.id,
    reason: penalty.reason,
    startsAt: penalty.startsAt.toISOString(),
    endsAt: penalty.endsAt.toISOString(),
    appliedById: penalty.appliedById,
  };
}

export function createPenaltiesService(
  penalties: PenaltyRepository,
  users: UserRepository,
): PenaltiesService {
  async function getActivePenaltyForUser(userId: string): Promise<ActivePenaltySummary | null> {
    const penalty = await penalties.findActiveByUserId(userId, new Date());

    return penalty ? toActivePenaltySummary(penalty) : null;
  }

  return {
    getActivePenaltyForUser,

    async assertUserCanManageActivities(userId: string): Promise<void> {
      const active = await getActivePenaltyForUser(userId);

      if (active) {
        const until = dateTimeFormatter.format(new Date(active.endsAt));

        throw new AppError(
          403,
          "USER_PENALIZED",
          `No podés crear ni vincular actividades porque tenés una sanción activa hasta el ${until}. Motivo: ${active.reason}`,
        );
      }
    },

    async applyPenalty(input: ApplyPenaltyCommand): Promise<ActivePenaltySummary> {
      const targetUser = await users.findById(input.targetUserId);

      if (!targetUser) {
        throw userNotFoundError();
      }

      if (targetUser.role === ROLES.admin) {
        throw new AppError(
          400,
          "CANNOT_PENALIZE_ADMIN",
          "No se puede sancionar a un administrador.",
        );
      }

      const startsAt = new Date();
      const endsAt = new Date(startsAt.getTime() + input.durationDays * DAY_IN_MS);

      try {
        const penalty = await penalties.create({
          userId: input.targetUserId,
          appliedById: input.appliedById,
          reason: input.reason,
          startsAt,
          endsAt,
        });

        return toActivePenaltySummary(penalty);
      } catch (error) {
        if (error instanceof PenaltyApplicantNotFoundError) {
          throw new AppError(
            404,
            "APPLICANT_NOT_FOUND",
            "El usuario que aplica la sanción no existe.",
          );
        }

        if (error instanceof PenaltyUserNotFoundError) {
          throw userNotFoundError();
        }

        throw error;
      }
    },

    async revokePenalty(targetUserId: string, penaltyId: string): Promise<void> {
      const penalty = await penalties.findActiveByIdAndUserId(penaltyId, targetUserId);

      if (!penalty) {
        throw new AppError(404, "PENALTY_NOT_FOUND", "La sanción no existe o ya fue levantada.");
      }

      await penalties.revoke(penalty.id, new Date());
    },
  };
}
