import { AppError } from "../../errors/app-error.js";
import { ROLES, type UserRole } from "../../lib/roles.js";
import { USER_STATUSES, type UserStatus } from "../../lib/user-status.js";

export type ApprovalStatus = typeof USER_STATUSES.approved | typeof USER_STATUSES.rejected;

const VALID_ROLES: readonly UserRole[] = Object.values(ROLES);
const VALID_STATUSES: readonly UserStatus[] = Object.values(USER_STATUSES);
const APPROVAL_STATUSES: readonly ApprovalStatus[] = [
  USER_STATUSES.approved,
  USER_STATUSES.rejected,
];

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

export function parseUserStatusQuery(status: unknown): UserStatus | undefined {
  if (status === undefined) {
    return undefined;
  }

  if (typeof status !== "string" || !VALID_STATUSES.includes(status as UserStatus)) {
    throw new AppError(400, "VALIDATION_ERROR", "Estado inválido.", {
      status: `El estado debe ser uno de: ${VALID_STATUSES.join(", ")}.`,
    });
  }

  return status as UserStatus;
}

export function parseApprovalInput(body: unknown): ApprovalStatus {
  if (!isRecord(body)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "El cuerpo de la solicitud debe ser un objeto JSON.",
    );
  }

  const { status } = body;

  if (typeof status !== "string" || !APPROVAL_STATUSES.includes(status as ApprovalStatus)) {
    throw new AppError(400, "VALIDATION_ERROR", "Estado inválido.", {
      status: `El estado debe ser uno de: ${APPROVAL_STATUSES.join(", ")}.`,
    });
  }

  return status as ApprovalStatus;
}
