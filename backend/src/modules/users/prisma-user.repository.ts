import type { PrismaClient } from "../../generated/prisma/client.js";
import { ROLES } from "../../lib/roles.js";
import { DuplicateUsernameError } from "./user.errors.js";
import type { CreateUserData, UpdateUserData, User, UserCredentials, UserSummary } from "./user.js";
import type { UserRepository } from "./user.repository.js";

type UserClient = Pick<PrismaClient, "user">;

interface UserRow {
  id: string;
  username: string;
  name: string;
  role: User["role"];
}

const USER_SELECT = { id: true, username: true, name: true, role: true } as const;
const SUMMARY_SELECT = { ...USER_SELECT, createdAt: true } as const;
const CREDENTIALS_SELECT = { ...USER_SELECT, passwordHash: true } as const;

function toUser(row: UserRow): User {
  return { id: row.id, username: row.username, name: row.name, role: row.role };
}

function toSummary(row: UserRow & { createdAt: Date }): UserSummary {
  return { ...toUser(row), createdAt: row.createdAt };
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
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

  async list(): Promise<UserSummary[]> {
    const users = await this.prisma.user.findMany({
      select: SUMMARY_SELECT,
      orderBy: { name: "asc" },
    });

    return users.map(toSummary);
  }

  async create(data: CreateUserData): Promise<User> {
    try {
      const user = await this.prisma.user.create({
        data: {
          username: data.username,
          name: data.name,
          passwordHash: data.passwordHash,
          ...(data.role === undefined ? {} : { role: data.role }),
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
        throw new DuplicateUsernameError(data.username);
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
}
