import type { PrismaClient } from "../../generated/prisma/client.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import {
  DuplicateGlossarySlugError,
  DuplicateGlossaryTermError,
  GlossaryCategoryNotFoundError,
  GlossaryTermNotFoundError,
} from "./glossary-term.errors.js";
import type {
  CreateGlossaryTermData,
  GlossaryTerm,
  GlossaryTermFilter,
  GlossaryTermOption,
  GlossaryTermStatus,
  UpdateGlossaryTermData,
} from "./glossary-term.js";
import type { GlossaryTermRepository } from "./glossary-term.repository.js";
import { normalizeGlossaryTerm } from "./glossary.slug.js";

type GlossaryTermClient = Pick<PrismaClient, "glossaryTerm">;

interface GlossaryTermRow {
  id: string;
  slug: string;
  term: string;
  definition: string;
  externalUrl: string | null;
  status: GlossaryTermStatus;
  createdAt: Date;
  updatedAt: Date;
  category: { id: string; name: string; slug: string } | null;
  proposedBy: { id: string; name: string; username: string } | null;
}

const GLOSSARY_TERM_SELECT = {
  id: true,
  slug: true,
  term: true,
  definition: true,
  externalUrl: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
  proposedBy: { select: { id: true, name: true, username: true } },
} as const;

function toGlossaryTerm(row: GlossaryTermRow): GlossaryTerm {
  return {
    id: row.id,
    slug: row.slug,
    term: row.term,
    definition: row.definition,
    externalUrl: row.externalUrl,
    status: row.status,
    category: row.category,
    proposedBy: row.proposedBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

function isForeignKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2003";
}

function toWhere(filter: GlossaryTermFilter) {
  const search = filter.search?.trim();

  return {
    status: filter.status,
    proposedById: filter.proposedById,
    category: filter.categorySlug ? { slug: filter.categorySlug } : undefined,
    OR: search
      ? [
          { normalizedTerm: { contains: normalizeGlossaryTerm(search) } },
          { definition: { contains: search, mode: "insensitive" as const } },
        ]
      : undefined,
  };
}

function isRecordNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2025";
}

export class PrismaGlossaryTermRepository implements GlossaryTermRepository {
  constructor(private readonly prisma: GlossaryTermClient) {}

  async list(
    filter: GlossaryTermFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<GlossaryTerm>> {
    const where = toWhere(filter);
    const [rows, total] = await Promise.all([
      this.prisma.glossaryTerm.findMany({
        where,
        select: GLOSSARY_TERM_SELECT,
        orderBy:
          filter.status === "PENDING"
            ? [{ createdAt: "asc" }, { id: "asc" }]
            : [{ slug: "asc" }, { id: "asc" }],
        take: pagination.limit,
        skip: pagination.offset,
      }),
      this.prisma.glossaryTerm.count({ where }),
    ]);

    return { items: rows.map(toGlossaryTerm), total };
  }

  async findByNormalizedTerm(normalizedTerm: string): Promise<GlossaryTerm | null> {
    const term = await this.prisma.glossaryTerm.findUnique({
      where: { normalizedTerm },
      select: GLOSSARY_TERM_SELECT,
    });

    return term ? toGlossaryTerm(term) : null;
  }

  async findById(id: string): Promise<GlossaryTerm | null> {
    const term = await this.prisma.glossaryTerm.findUnique({
      where: { id },
      select: GLOSSARY_TERM_SELECT,
    });

    return term ? toGlossaryTerm(term) : null;
  }

  async findBySlug(slug: string): Promise<GlossaryTerm | null> {
    const term = await this.prisma.glossaryTerm.findUnique({
      where: { slug },
      select: GLOSSARY_TERM_SELECT,
    });

    return term ? toGlossaryTerm(term) : null;
  }

  async findApprovedBySlug(slug: string): Promise<GlossaryTerm | null> {
    const term = await this.prisma.glossaryTerm.findFirst({
      where: { slug, status: "APPROVED" },
      select: GLOSSARY_TERM_SELECT,
    });

    return term ? toGlossaryTerm(term) : null;
  }

  listApprovedOptions(): Promise<GlossaryTermOption[]> {
    return this.prisma.glossaryTerm.findMany({
      where: { status: "APPROVED" },
      select: { id: true, slug: true, term: true },
      orderBy: [{ slug: "asc" }, { id: "asc" }],
    });
  }

  countApprovedByIds(ids: string[]): Promise<number> {
    return this.prisma.glossaryTerm.count({ where: { id: { in: ids }, status: "APPROVED" } });
  }

  async create(data: CreateGlossaryTermData): Promise<GlossaryTerm> {
    try {
      const term = await this.prisma.glossaryTerm.create({
        data: {
          slug: data.slug,
          term: data.term,
          normalizedTerm: data.normalizedTerm,
          definition: data.definition,
          externalUrl: data.externalUrl,
          categoryId: data.categoryId,
          status: data.status,
          proposedById: data.proposedById,
        },
        select: GLOSSARY_TERM_SELECT,
      });

      return toGlossaryTerm(term);
    } catch (error) {
      if (isForeignKeyError(error) && data.categoryId) {
        throw new GlossaryCategoryNotFoundError(data.categoryId);
      }

      if (isUniqueConstraintError(error)) {
        const duplicateTerm = await this.findByNormalizedTerm(data.normalizedTerm);

        if (duplicateTerm) {
          throw new DuplicateGlossaryTermError(data.term);
        }

        const duplicateSlug = await this.findBySlug(data.slug);

        if (duplicateSlug) {
          throw new DuplicateGlossarySlugError(data.slug);
        }
      }

      throw error;
    }
  }

  async update(id: string, data: UpdateGlossaryTermData): Promise<GlossaryTerm> {
    try {
      const term = await this.prisma.glossaryTerm.update({
        where: { id },
        data,
        select: GLOSSARY_TERM_SELECT,
      });

      return toGlossaryTerm(term);
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw new GlossaryTermNotFoundError(id);
      }

      if (isForeignKeyError(error) && data.categoryId) {
        throw new GlossaryCategoryNotFoundError(data.categoryId);
      }

      if (isUniqueConstraintError(error)) {
        if (data.normalizedTerm !== undefined) {
          const duplicateTerm = await this.findByNormalizedTerm(data.normalizedTerm);

          if (duplicateTerm && duplicateTerm.id !== id) {
            throw new DuplicateGlossaryTermError(data.term ?? duplicateTerm.term);
          }
        }

        if (data.slug !== undefined) {
          const duplicateSlug = await this.findBySlug(data.slug);

          if (duplicateSlug && duplicateSlug.id !== id) {
            throw new DuplicateGlossarySlugError(data.slug);
          }
        }
      }

      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.glossaryTerm.delete({ where: { id } });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw new GlossaryTermNotFoundError(id);
      }

      throw error;
    }
  }
}
