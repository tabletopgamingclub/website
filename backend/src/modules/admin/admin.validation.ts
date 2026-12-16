import { AppError } from "../../errors/app-error.js";
import { ROLES, type UserRole } from "../../lib/roles.js";

const VALID_ROLES: readonly UserRole[] = Object.values(ROLES);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && VALID_ROLES.includes(value as UserRole);
}

export function parseChangeRoleInput(body: unknown): UserRole {
  if (!isRecord(body)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "El cuerpo de la solicitud debe ser un objeto JSON.",
    );
  }

  if (!isUserRole(body.role)) {
    throw new AppError(400, "VALIDATION_ERROR", "Rol inválido.", {
      role: `El rol debe ser uno de: ${VALID_ROLES.join(", ")}.`,
    });
  }

  return body.role;
}
