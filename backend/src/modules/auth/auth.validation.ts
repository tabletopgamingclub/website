import { validateName, validateUsername } from "../users/user.validation.js";
import { parseJsonObject, throwValidationError } from "../../lib/validation.js";
import type { LoginInput, RegisterInput } from "./auth.service.js";

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

export function validatePassword(password: string): string | undefined {
  if (password.length === 0) {
    return "La contraseña es obligatoria.";
  }

  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    return `La contraseña debe tener entre ${PASSWORD_MIN_LENGTH} y ${PASSWORD_MAX_LENGTH} caracteres.`;
  }

  return undefined;
}

export function parseLoginInput(body: unknown): LoginInput {
  const record = parseJsonObject(body);
  const fieldErrors: Record<string, string> = {};
  const username = typeof record.username === "string" ? record.username.trim() : "";
  const password = typeof record.password === "string" ? record.password : "";

  const usernameError = validateUsername(username);
  const passwordError = validatePassword(password);

  if (usernameError) {
    fieldErrors.username = usernameError;
  }

  if (passwordError) {
    fieldErrors.password = passwordError;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throwValidationError("Datos de inicio de sesión inválidos.", fieldErrors);
  }

  return { username, password };
}

export function parseRegisterInput(body: unknown): RegisterInput {
  const record = parseJsonObject(body);
  const fieldErrors: Record<string, string> = {};
  const username = typeof record.username === "string" ? record.username.trim() : "";
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const password = typeof record.password === "string" ? record.password : "";
  const passwordConfirmation =
    typeof record.passwordConfirmation === "string" ? record.passwordConfirmation : "";

  const usernameError = validateUsername(username);
  const nameError = validateName(name);
  const passwordError = validatePassword(password);

  if (usernameError) {
    fieldErrors.username = usernameError;
  }

  if (nameError) {
    fieldErrors.name = nameError;
  }

  if (passwordError) {
    fieldErrors.password = passwordError;
  }

  if (passwordConfirmation.length === 0) {
    fieldErrors.passwordConfirmation = "Repetí la contraseña.";
  } else if (passwordConfirmation !== password) {
    fieldErrors.passwordConfirmation = "Las contraseñas no coinciden.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    throwValidationError("Datos de registro inválidos.", fieldErrors);
  }

  return { username, name, password };
}
