import { parseJsonObject, throwValidationError } from "../../lib/validation.js";
import { ROLES, type UserRole } from "../../lib/roles.js";
import { USER_STATUSES, type UserStatus } from "../../lib/user-status.js";

export type ApprovalStatus = typeof USER_STATUSES.approved | typeof USER_STATUSES.rejected;

const VALID_ROLES: readonly UserRole[] = Object.values(ROLES);
const VALID_STATUSES: readonly UserStatus[] = Object.values(USER_STATUSES);
const APPROVAL_STATUSES: readonly ApprovalStatus[] = [
  USER_STATUSES.approved,
  USER_STATUSES.rejected,
];

function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && VALID_ROLES.includes(value as UserRole);
}

export function parseChangeRoleInput(body: unknown): UserRole {
  const record = parseJsonObject(body);

  if (!isUserRole(record.role)) {
    throwValidationError("Rol inválido.", {
      role: `El rol debe ser uno de: ${VALID_ROLES.join(", ")}.`,
    });
  }

  return record.role;
}

export function parseUserStatusQuery(status: unknown): UserStatus | undefined {
  if (status === undefined) {
    return undefined;
  }

  if (typeof status !== "string" || !VALID_STATUSES.includes(status as UserStatus)) {
    throwValidationError("Estado inválido.", {
      status: `El estado debe ser uno de: ${VALID_STATUSES.join(", ")}.`,
    });
  }

  return status as UserStatus;
}

export function parseUserStatusInput(body: unknown): ApprovalStatus {
  const record = parseJsonObject(body);
  const { status } = record;

  if (typeof status !== "string" || !APPROVAL_STATUSES.includes(status as ApprovalStatus)) {
    throwValidationError("Estado inválido.", {
      status: `El estado debe ser uno de: ${APPROVAL_STATUSES.join(", ")}.`,
    });
  }

  return status as ApprovalStatus;
}
