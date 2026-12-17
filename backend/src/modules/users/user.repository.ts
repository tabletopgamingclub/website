import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type { UserRole } from "../../lib/roles.js";
import type { UserStatus } from "../../lib/user-status.js";
import type {
  CreateUserData,
  UpdateUserData,
  User,
  UserAccess,
  UserCredentials,
  UserListFilter,
  UserSummary,
} from "./user.js";

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  findCredentialsByUsername(username: string): Promise<UserCredentials | null>;
  findRoleById(id: string): Promise<UserRole | null>;
  findAccessById(id: string): Promise<UserAccess | null>;
  list(
    pagination: PaginationParams,
    filter?: UserListFilter,
  ): Promise<PaginatedResult<UserSummary>>;
  create(data: CreateUserData): Promise<User>;
  update(id: string, data: UpdateUserData): Promise<User>;
  existsAdmin(): Promise<boolean>;
  changeRole(id: string, role: UserRole): Promise<User>;
  changeStatus(id: string, status: UserStatus): Promise<User>;
}
