import type { UserRole } from "./roles";

export const ROLE_HOME_PATHS = {
  ADMIN: "/studio/admin",
  MEMBER: "/studio",
} as const satisfies Record<UserRole, `/${string}`>;

export type RoleHomePath = (typeof ROLE_HOME_PATHS)[keyof typeof ROLE_HOME_PATHS];

const DEFAULT_HOME_PATH: RoleHomePath = ROLE_HOME_PATHS.MEMBER;

function isUserRole(value: unknown): value is UserRole {
  return value === "ADMIN" || value === "MEMBER";
}

export function getRoleHomePath(role: UserRole | string | null | undefined): RoleHomePath {
  return isUserRole(role) ? ROLE_HOME_PATHS[role] : DEFAULT_HOME_PATH;
}
