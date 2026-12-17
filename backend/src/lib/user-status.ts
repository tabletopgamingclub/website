import { UserStatus as PrismaUserStatus } from "../generated/prisma/enums.js";

export const USER_STATUSES = {
  pending: PrismaUserStatus.PENDING,
  approved: PrismaUserStatus.APPROVED,
  rejected: PrismaUserStatus.REJECTED,
} as const;

export type UserStatus = PrismaUserStatus;
