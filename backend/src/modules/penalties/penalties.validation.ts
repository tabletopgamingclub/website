import { AppError } from "../../errors/app-error.js";

export interface ApplyPenaltyInput {
  reason: string;
  durationDays: number;
}

export function parseApplyPenaltyBody(body: unknown): ApplyPenaltyInput {
  const data = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
  const fieldErrors: Record<string, string> = {};

  const rawReason = typeof data.reason === "string" ? data.reason.trim() : "";
  if (!rawReason) {
    fieldErrors.reason = "El motivo de la sanción es obligatorio.";
  }

  const rawDays = Number(data.durationDays);
  if (!Number.isInteger(rawDays) || rawDays < 1 || rawDays > 365) {
    fieldErrors.durationDays = "La duración debe ser un número entero entre 1 y 365 días.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos de sanción inválidos.", fieldErrors);
  }

  return {
    reason: rawReason,
    durationDays: rawDays,
  };
}
