export type UserRole = "ADMIN" | "MEMBER";

export const USER_ROLES: readonly UserRole[] = ["ADMIN", "MEMBER"];

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrador/a",
  MEMBER: "Miembro",
};

export function isAdmin(user: { role: UserRole }): boolean {
  return user.role === "ADMIN";
}

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && USER_ROLES.includes(value as UserRole);
}
