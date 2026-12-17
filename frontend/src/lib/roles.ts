export type UserRole = "ADMIN" | "MEMBER";

export const USER_ROLES: readonly UserRole[] = ["ADMIN", "MEMBER"];

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrador/a",
  MEMBER: "Miembro",
};

export const ROLE_HOME_PATHS = {
  ADMIN: "/studio/admin",
  MEMBER: "/studio",
} as const satisfies Record<UserRole, `/${string}`>;

export type RoleHomePath = (typeof ROLE_HOME_PATHS)[keyof typeof ROLE_HOME_PATHS];

const DEFAULT_HOME_PATH: RoleHomePath = ROLE_HOME_PATHS.MEMBER;

export function isAdmin(user: { role: UserRole }): boolean {
  return user.role === "ADMIN";
}

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && USER_ROLES.includes(value as UserRole);
}

export function getRoleHomePath(role: UserRole | string | null | undefined): RoleHomePath {
  return isUserRole(role) ? ROLE_HOME_PATHS[role] : DEFAULT_HOME_PATH;
}
