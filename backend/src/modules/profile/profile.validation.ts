import { parseOrThrow } from "../../lib/validation/zod.js";
import type { UpdateUserData } from "../users/user.js";
import { updateProfileBodySchema } from "./profile.schemas.js";

export function parseUpdateProfileInput(body: unknown): UpdateUserData {
  return parseOrThrow(updateProfileBodySchema, body, "Datos de perfil inválidos.");
}
