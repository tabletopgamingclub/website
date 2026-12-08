export type UserRole = "ADMIN" | "MEMBER";

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrador/a",
  MEMBER: "Miembro",
};

export function isAdmin(user: { role: UserRole }): boolean {
  return user.role === "ADMIN";
}

const ROLE_HOME_PATHS: Record<UserRole, string> = {
  ADMIN: "/admin",
  MEMBER: "/profile",
};

export function getRoleHomePath(role: UserRole): string {
  return ROLE_HOME_PATHS[role];
}
