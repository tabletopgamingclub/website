import { parseOrThrow, validateField } from "../../lib/validation/zod.js";
import { loginBodySchema, passwordSchema, usernameSchema } from "./auth.schemas.js";
import type { LoginInput } from "./auth.service.js";

export function validateUsername(username: string): string | undefined {
  return validateField(usernameSchema, username);
}

export function validatePassword(password: string): string | undefined {
  return validateField(passwordSchema, password);
}

export function parseLoginInput(body: unknown): LoginInput {
  return parseOrThrow(loginBodySchema, body, "Datos de inicio de sesión inválidos.");
}
