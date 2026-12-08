export type UserRole = "ADMIN" | "MEMBER";

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrador/a",
  MEMBER: "Miembro",
};

export function isAdmin(user: { role: UserRole }): boolean {
  return user.role === "ADMIN";
}
