import type { PrismaClient } from "../../generated/prisma/client.js";
import { DuplicateGlossarySlugError, DuplicateGlossaryTermError } from "./glossary-term.errors.js";
import type { CreateGlossaryTermData, GlossaryTerm } from "./glossary-term.js";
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

export class PrismaGlossaryTermRepository implements GlossaryTermRepository {
  constructor(private readonly prisma: GlossaryTermClient) {}

  async list(): Promise<GlossaryTerm[]> {
    const terms = await this.prisma.glossaryTerm.findMany({
      select: GLOSSARY_TERM_SELECT,
      orderBy: { slug: "asc" },
    });

    return terms.map(toGlossaryTerm);
  }

  async findByNormalizedTerm(normalizedTerm: string): Promise<GlossaryTerm | null> {
    const term = await this.prisma.glossaryTerm.findUnique({
      where: { normalizedTerm },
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
}
