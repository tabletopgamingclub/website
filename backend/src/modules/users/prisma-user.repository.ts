import type { PrismaClient } from "../../generated/prisma/client.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import { ROLES } from "../../lib/roles.js";
import type { UserStatus } from "../../lib/user-status.js";
import {
  DuplicateUsernameError,
  LastAdminError,
  RoleChangeConflictError,
  UserNotFoundError,
} from "./user.errors.js";
import type {
  CreateUserData,
  UpdateUserData,
  User,
  UserAccess,
  UserCredentials,
  UserListFilter,
  UserSummary,
} from "./user.js";
import type { UserRepository } from "./user.repository.js";

type UserClient = Pick<PrismaClient, "user" | "$transaction">;

interface UserRow {
  id: string;
  username: string;
  name: string;
  role: User["role"];
  status: User["status"];
}

const USER_SELECT = { id: true, username: true, name: true, role: true, status: true } as const;
const SUMMARY_SELECT = { ...USER_SELECT, createdAt: true } as const;
const CREDENTIALS_SELECT = { ...USER_SELECT, passwordHash: true } as const;

function toUser(row: UserRow): User {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    role: row.role,
    status: row.status,
  };
}

function toSummary(row: UserRow & { createdAt: Date }): UserSummary {
  return { ...toUser(row), createdAt: row.createdAt };
}

function hasPrismaCode(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

function isUniqueViolation(error: unknown): boolean {
  return hasPrismaCode(error, "P2002");
}

function isTransactionConflict(error: unknown): boolean {
  return hasPrismaCode(error, "P2034");
}

function isRecordNotFound(error: unknown): boolean {
  return hasPrismaCode(error, "P2025");
}

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: UserClient) {}

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id }, select: USER_SELECT });

    return user ? toUser(user) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { username }, select: USER_SELECT });

    return user ? toUser(user) : null;
  }

  async findCredentialsByUsername(username: string): Promise<UserCredentials | null> {
    const credentials = await this.prisma.user.findUnique({
      where: { username },
      select: CREDENTIALS_SELECT,
    });

    if (!credentials) return null;

    return { user: toUser(credentials), passwordHash: credentials.passwordHash };
  }

  async findRoleById(id: string): Promise<User["role"] | null> {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { role: true } });

    return user?.role ?? null;
  }

  async findAccessById(id: string): Promise<UserAccess | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { role: true, status: true },
    });

    return user ?? null;
  }

  async list(
    pagination: PaginationParams,
    filter: UserListFilter = {},
  ): Promise<PaginatedResult<UserSummary>> {
    const where = filter.status === undefined ? {} : { status: filter.status };
    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: SUMMARY_SELECT,
        orderBy: [{ name: "asc" }, { id: "asc" }],
        take: pagination.limit,
        skip: pagination.offset,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { items: rows.map(toSummary), total };
  }

  async create(data: CreateUserData): Promise<User> {
    try {
      const user = await this.prisma.user.create({
        data: {
          username: data.username,
          name: data.name,
          passwordHash: data.passwordHash,
          ...(data.role === undefined ? {} : { role: data.role }),
          ...(data.status === undefined ? {} : { status: data.status }),
        },
        select: USER_SELECT,
      });

      return toUser(user);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new DuplicateUsernameError(data.username);
      }

      throw error;
    }
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    try {
      const user = await this.prisma.user.update({
        where: { id },
        data: { username: data.username, name: data.name },
        select: USER_SELECT,
      });

      return toUser(user);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new DuplicateUsernameError(data.username ?? "");
      }

      if (isRecordNotFound(error)) {
        throw new UserNotFoundError(id);
      }

      throw error;
    }
  }

  async existsAdmin(): Promise<boolean> {
    const admin = await this.prisma.user.findFirst({
      where: { role: ROLES.admin },
      select: { id: true },
    });

    return admin !== null;
  }

  async changeRole(id: string, role: User["role"]): Promise<User> {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const current = await tx.user.findUnique({ where: { id }, select: { role: true } });

          if (!current) {
            throw new UserNotFoundError(id);
          }

          if (current.role === ROLES.admin && role !== ROLES.admin) {
            const admins = await tx.user.count({ where: { role: ROLES.admin } });

            if (admins <= 1) {
              throw new LastAdminError();
            }
          }

          const user = await tx.user.update({
            where: { id },
            data: { role },
            select: USER_SELECT,
          });

          return toUser(user);
        },
        { isolationLevel: "Serializable" },
      );
    } catch (error) {
      if (isTransactionConflict(error)) {
        throw new RoleChangeConflictError();
      }

      throw error;
    }
  }

  async changeStatus(id: string, status: UserStatus): Promise<User> {
    try {
      const user = await this.prisma.user.update({
        where: { id },
        data: { status },
        select: USER_SELECT,
      });

      return toUser(user);
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw new UserNotFoundError(id);
      }

      throw error;
    }
  }
}
