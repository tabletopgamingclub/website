import type { RequestHandler } from "express";

import { AppError } from "../../errors/app-error.js";
import { createPenaltiesService } from "./penalties.service.js";
import { parseApplyPenaltyBody } from "./penalties.validation.js";

const penaltiesService = createPenaltiesService();

function requireStringParam(value: string | string[] | undefined, name: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(400, "VALIDATION_ERROR", `El parámetro ${name} es inválido.`);
  }
  return value;
}

export const postUserPenalty: RequestHandler = async (req, res) => {
  const appliedById = req.user?.userId;

  if (!appliedById) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const targetUserId = requireStringParam(req.params.id, "id");
  const { reason, durationDays } = parseApplyPenaltyBody(req.body);

  const penalty = await penaltiesService.applyPenalty({
    targetUserId,
    appliedById,
    reason,
    durationDays,
  });

  res.status(201).json({ penalty });
};

export const deleteUserPenalty: RequestHandler = async (req, res) => {
  const targetUserId = requireStringParam(req.params.id, "id");
  const penaltyId = requireStringParam(req.params.penaltyId, "penaltyId");

  await penaltiesService.revokePenalty(targetUserId, penaltyId);
  res.status(204).send();
};