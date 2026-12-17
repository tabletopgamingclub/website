import { parseJsonObject, throwValidationError } from "../../lib/validation.js";

const REASON_MAX_LENGTH = 500;
const MAX_DURATION_DAYS = 365;

export interface ApplyPenaltyInput {
  reason: string;
  durationDays: number;
}

export function parseApplyPenaltyBody(body: unknown): ApplyPenaltyInput {
  const record = parseJsonObject(body);
  const fieldErrors: Record<string, string> = {};

  const reason = typeof record.reason === "string" ? record.reason.trim() : "";

  if (!reason) {
    fieldErrors.reason = "El motivo de la sanción es obligatorio.";
  } else if (reason.length > REASON_MAX_LENGTH) {
    fieldErrors.reason = `El motivo puede tener hasta ${REASON_MAX_LENGTH} caracteres.`;
  }

  const durationDays = record.durationDays;

  if (
    typeof durationDays !== "number" ||
    !Number.isInteger(durationDays) ||
    durationDays < 1 ||
    durationDays > MAX_DURATION_DAYS
  ) {
    fieldErrors.durationDays = `La duración debe ser un número entero entre 1 y ${MAX_DURATION_DAYS} días.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throwValidationError("Datos de sanción inválidos.", fieldErrors);
  }

  return {
    reason,
    durationDays: durationDays as number,
  };
}
