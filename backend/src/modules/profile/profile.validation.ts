import { parseJsonObject, throwValidationError } from "../../lib/validation.js";
import type { UpdateUserData } from "../users/user.js";
import { validateName, validateUsername } from "../users/user.validation.js";

export function parseUpdateProfileInput(body: unknown): UpdateUserData {
  const record = parseJsonObject(body);
  const fieldErrors: Record<string, string> = {};
  const input: UpdateUserData = {};

  if (record.name !== undefined) {
    const name = typeof record.name === "string" ? record.name.trim() : "";
    const nameError = validateName(name);

    if (nameError) {
      fieldErrors.name = nameError;
    } else {
      input.name = name;
    }
  }

  if (record.username !== undefined) {
    const username = typeof record.username === "string" ? record.username.trim() : "";
    const usernameError = validateUsername(username);

    if (usernameError) {
      fieldErrors.username = usernameError;
    } else {
      input.username = username;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throwValidationError("Datos de perfil inválidos.", fieldErrors);
  }

  if (Object.keys(input).length === 0) {
    throwValidationError("Debe indicar al menos un campo para actualizar.", {});
  }

  return input;
}
