import type { AuthedHandler } from "../../lib/auth-route.js";
import { penaltiesService } from "../../container.js";
import { AppError } from "../../errors/app-error.js";
import { parseApplyPenaltyBody } from "./penalties.validation.js";

function requireStringParam(value: string | string[] | undefined, name: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(400, "VALIDATION_ERROR", `El parámetro ${name} es inválido.`);
  }
  return value;
}

export const postUserPenalty: AuthedHandler<{ id: string }> = async (req, res) => {
  const targetUserId = requireStringParam(req.params.id, "id");
  const { reason, durationDays } = parseApplyPenaltyBody(req.body);

  const penalty = await penaltiesService.applyPenalty({
    targetUserId,
    appliedById: req.user.userId,
    reason,
    durationDays,
  });

  res.status(201).json({ penalty });
};

export const deleteUserPenalty: AuthedHandler<{ id: string; penaltyId: string }> = async (
  req,
  res,
) => {
  const targetUserId = requireStringParam(req.params.id, "id");
  const penaltyId = requireStringParam(req.params.penaltyId, "penaltyId");

  await penaltiesService.revokePenalty(targetUserId, penaltyId);
  res.status(204).send();
};
