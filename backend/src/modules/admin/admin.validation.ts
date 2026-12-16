import { parseOrThrow } from "../../lib/validation/zod.js";
import type { UserRole } from "../../lib/roles.js";
import { changeRoleBodySchema } from "./admin.schemas.js";

export function parseChangeRoleInput(body: unknown): UserRole {
  return parseOrThrow(changeRoleBodySchema, body, "Rol inválido.").role;
}
