import type { UserRole } from "../../lib/roles.js";
import type { UserStatus } from "../../lib/user-status.js";

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  status: UserStatus;
}

export interface UserSummary extends User {
  createdAt: Date;
}

export interface UserCredentials {
  user: User;
  passwordHash: string;
}

export interface CreateUserData {
  username: string;
  name: string;
  passwordHash: string;
  role?: UserRole;
  status?: UserStatus;
}

export interface UpdateUserData {
  username?: string;
  name?: string;
}

export interface UserAccess {
  role: UserRole;
  status: UserStatus;
}

export interface UserListFilter {
  status?: UserStatus;
}
