import { AppError } from "../errors/app-error.js";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseJsonObject(
  body: unknown,
  message = "El cuerpo de la solicitud debe ser un objeto JSON.",
): Record<string, unknown> {
  if (!isRecord(body)) {
    throw new AppError(400, "VALIDATION_ERROR", message);
  }

  return body;
}

export function throwValidationError(message: string, fieldErrors: Record<string, string>): never {
  throw new AppError(400, "VALIDATION_ERROR", message, fieldErrors);
}

export function parseNonEmptyStringParam(
  value: string | string[] | undefined,
  name: string,
): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(400, "VALIDATION_ERROR", `El parámetro ${name} es inválido.`);
  }

  return value;
}
