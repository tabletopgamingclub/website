import type { UserRole } from "./roles";

/**
 * Destino inicial de cada rol dentro del club.
 *
 * El tipo se restringe a rutas internas (`/...`), por lo que no es posible
 * configurar aquí una redirección externa.
 */
export const ROLE_HOME_PATHS = {
  ADMIN: "/admin",
  MEMBER: "/profile",
} as const satisfies Record<UserRole, `/${string}`>;

export type RoleHomePath = (typeof ROLE_HOME_PATHS)[keyof typeof ROLE_HOME_PATHS];

const DEFAULT_HOME_PATH: RoleHomePath = ROLE_HOME_PATHS.MEMBER;

function isUserRole(value: unknown): value is UserRole {
  return value === "ADMIN" || value === "MEMBER";
}

/**
 * Devuelve la ruta interna que corresponde al rol.
 *
 * Ante un rol desconocido o ausente (por ejemplo, datos inesperados del
 * backend) se usa el destino de miembro como valor seguro.
 */
export function getRoleHomePath(role: UserRole | string | null | undefined): RoleHomePath {
  return isUserRole(role) ? ROLE_HOME_PATHS[role] : DEFAULT_HOME_PATH;
}
