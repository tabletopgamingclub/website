import type { PrismaClient } from "../../generated/prisma/client.js";
import { PenaltyApplicantNotFoundError, PenaltyUserNotFoundError } from "./penalty.errors.js";
import type { CreatePenaltyData, Penalty } from "./penalty.js";
import type { PenaltyRepository } from "./penalty.repository.js";

type PenaltyClient = Pick<PrismaClient, "penalty">;

const PENALTY_SELECT = {
  id: true,
  userId: true,
  appliedById: true,
  reason: true,
  startsAt: true,
  endsAt: true,
  revokedAt: true,
  createdAt: true,
} as const;

function toPenalty(row: Penalty): Penalty {
  return {
    id: row.id,
    userId: row.userId,
    appliedById: row.appliedById,
    reason: row.reason,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    revokedAt: row.revokedAt,
    createdAt: row.createdAt,
  };
}

interface ForeignKeyViolation {
  code: "P2003";
  meta?: {
    field_name?: string;
    constraint?: string;
    driverAdapterError?: {
      cause?: {
        constraint?: string | { index?: string; fields?: string[] };
      };
    };
  };
}

function isForeignKeyViolation(error: unknown): error is ForeignKeyViolation {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2003";
}

function getForeignKeyDescription(error: ForeignKeyViolation): string {
  const { meta } = error;

  if (typeof meta?.field_name === "string") {
    return meta.field_name;
  }

  if (typeof meta?.constraint === "string") {
    return meta.constraint;
  }

  const constraint = meta?.driverAdapterError?.cause?.constraint;

  if (typeof constraint === "string") {
    return constraint;
  }

  if (typeof constraint?.index === "string") {
    return constraint.index;
  }

  if (Array.isArray(constraint?.fields)) {
    return constraint.fields.join(",");
  }

  return "";
}

function isApplicantForeignKey(description: string): boolean {
  return /applied_?by_?id/i.test(description);
}

export class PrismaPenaltyRepository implements PenaltyRepository {
  constructor(private readonly prisma: PenaltyClient) {}

  async findActiveByUserId(userId: string, now: Date): Promise<Penalty | null> {
    const penalty = await this.prisma.penalty.findFirst({
      where: {
        userId,
        revokedAt: null,
        endsAt: { gt: now },
      },
      orderBy: { endsAt: "desc" },
      select: PENALTY_SELECT,
    });

    return penalty ? toPenalty(penalty) : null;
  }

  async findActiveByIdAndUserId(id: string, userId: string): Promise<Penalty | null> {
    const penalty = await this.prisma.penalty.findFirst({
      where: {
        id,
        userId,
        revokedAt: null,
      },
      select: PENALTY_SELECT,
    });

    return penalty ? toPenalty(penalty) : null;
  }

  async create(data: CreatePenaltyData): Promise<Penalty> {
    try {
      const penalty = await this.prisma.penalty.create({
        data,
        select: PENALTY_SELECT,
      });

      return toPenalty(penalty);
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        const description = getForeignKeyDescription(error);

        throw isApplicantForeignKey(description)
          ? new PenaltyApplicantNotFoundError()
          : new PenaltyUserNotFoundError();
      }

      throw error;
    }
  }

  async revoke(id: string, revokedAt: Date): Promise<Penalty> {
    const penalty = await this.prisma.penalty.update({
      where: { id },
      data: { revokedAt },
      select: PENALTY_SELECT,
    });

    return toPenalty(penalty);
  }
}
