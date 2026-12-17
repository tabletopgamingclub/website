import type { AuthedHandler } from "../../lib/auth-route.js";
import { penaltiesService } from "../../container.js";
import { parseNonEmptyStringParam } from "../../lib/validation.js";
import { parseApplyPenaltyBody } from "./penalties.validation.js";

export const postUserPenalty: AuthedHandler<{ id: string }> = async (req, res) => {
  const targetUserId = parseNonEmptyStringParam(req.params.id, "id");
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
  const targetUserId = parseNonEmptyStringParam(req.params.id, "id");
  const penaltyId = parseNonEmptyStringParam(req.params.penaltyId, "penaltyId");

  await penaltiesService.revokePenalty(targetUserId, penaltyId);
  res.status(204).send();
};
