import type { PrismaClient } from "../../generated/prisma/client.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import {
  DuplicateGlossarySlugError,
  DuplicateGlossaryTermError,
  GlossaryTermNotFoundError,
} from "./glossary-term.errors.js";
import type {
  CreateGlossaryTermData,
  GlossaryTerm,
  UpdateGlossaryTermData,
} from "./glossary-term.js";
import type { GlossaryTermRepository } from "./glossary-term.repository.js";

type GlossaryTermClient = Pick<PrismaClient, "glossaryTerm">;

interface GlossaryTermRow {
  id: string;
  slug: string;
  term: string;
  definition: string;
  createdAt: Date;
  updatedAt: Date;
}

const GLOSSARY_TERM_SELECT = {
  id: true,
  slug: true,
  term: true,
  definition: true,
  createdAt: true,
  updatedAt: true,
} as const;

function toGlossaryTerm(row: GlossaryTermRow): GlossaryTerm {
  return {
    id: row.id,
    slug: row.slug,
    term: row.term,
    definition: row.definition,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function getUniqueTarget(error: unknown): string[] {
  if (typeof error !== "object" || error === null) {
    return [];
  }

  if (!("code" in error) || error.code !== "P2002") {
    return [];
  }

  if (!("meta" in error) || typeof error.meta !== "object" || error.meta === null) {
    return [];
  }

  if (!("target" in error.meta)) {
    return [];
  }

  const target = error.meta.target;

  if (Array.isArray(target)) {
    return target.filter((field): field is string => typeof field === "string");
  }

  return typeof target === "string" ? [target] : [];
}

function isRecordNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2025";
}

export class PrismaGlossaryTermRepository implements GlossaryTermRepository {
  constructor(private readonly prisma: GlossaryTermClient) {}

  async list(pagination: PaginationParams): Promise<PaginatedResult<GlossaryTerm>> {
    const [rows, total] = await Promise.all([
      this.prisma.glossaryTerm.findMany({
        select: GLOSSARY_TERM_SELECT,
        orderBy: [{ slug: "asc" }, { id: "asc" }],
        take: pagination.limit,
        skip: pagination.offset,
      }),
      this.prisma.glossaryTerm.count(),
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

  async create(data: CreateGlossaryTermData): Promise<GlossaryTerm> {
    try {
      const term = await this.prisma.glossaryTerm.create({
        data: {
          slug: data.slug,
          term: data.term,
          normalizedTerm: data.normalizedTerm,
          definition: data.definition,
        },
        select: GLOSSARY_TERM_SELECT,
      });

      return toGlossaryTerm(term);
    } catch (error) {
      const target = getUniqueTarget(error);

      if (target.some((field) => field.includes("slug"))) {
        throw new DuplicateGlossarySlugError(data.slug);
      }

      if (target.some((field) => field.includes("term"))) {
        throw new DuplicateGlossaryTermError(data.term);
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

      const target = getUniqueTarget(error);

      if (target.some((field) => field.includes("term"))) {
        throw new DuplicateGlossaryTermError(data.term ?? "");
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
