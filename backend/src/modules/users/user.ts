import type { UserRole } from "../../lib/roles.js";

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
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
}

export interface UpdateUserData {
  username: string;
  name: string;
}
