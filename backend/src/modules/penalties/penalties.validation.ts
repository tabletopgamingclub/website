import { parseOrThrow } from "../../lib/validation/zod.js";
import { applyPenaltyBodySchema } from "./penalties.schemas.js";

export interface ApplyPenaltyInput {
  reason: string;
  durationDays: number;
}

export function parseApplyPenaltyBody(body: unknown): ApplyPenaltyInput {
  return parseOrThrow(applyPenaltyBodySchema, body, "Datos de sanción inválidos.");
}
