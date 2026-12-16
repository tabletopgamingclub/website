import type { UserRole } from "../../lib/roles.js";
import type { CreateUserData, UpdateUserData, User, UserCredentials, UserSummary } from "./user.js";

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  findCredentialsByUsername(username: string): Promise<UserCredentials | null>;
  findRoleById(id: string): Promise<UserRole | null>;
  list(): Promise<UserSummary[]>;
  create(data: CreateUserData): Promise<User>;
  update(id: string, data: UpdateUserData): Promise<User>;
  existsAdmin(): Promise<boolean>;
  changeRole(id: string, role: UserRole): Promise<User>;
}
