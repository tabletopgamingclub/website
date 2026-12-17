import { AppError } from "../../errors/app-error.js";
import { validateName, validateUsername } from "../auth/auth.validation.js";
import type { UpdateUserData } from "../users/user.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseUpdateProfileInput(body: unknown): UpdateUserData {
  if (!isRecord(body)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "El cuerpo de la solicitud debe ser un objeto JSON.",
    );
  }

  const fieldErrors: Record<string, string> = {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const username = typeof body.username === "string" ? body.username.trim() : "";

  const nameError = validateName(name);
  const usernameError = validateUsername(username);

  if (nameError) {
    fieldErrors.name = nameError;
  }

  if (usernameError) {
    fieldErrors.username = usernameError;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos de perfil inválidos.", fieldErrors);
  }

  return { name, username };
}
