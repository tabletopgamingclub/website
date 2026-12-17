import type { UserRole } from "./roles.js";

export interface AuthUser {
  userId: string;
  role: UserRole;
}
