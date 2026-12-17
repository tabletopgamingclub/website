import type { PrismaClient } from "../../generated/prisma/client.js";
import { DuplicateGlossaryCategoryError } from "./glossary-category.errors.js";
import type { GlossaryCategory, GlossaryCategoryData } from "./glossary-category.js";
import type { GlossaryCategoryRepository } from "./glossary-category.repository.js";

type GlossaryCategoryClient = Pick<PrismaClient, "glossaryCategory">;

const GLOSSARY_CATEGORY_SELECT = {
  id: true,
  name: true,
  slug: true,
  _count: { select: { terms: { where: { status: "APPROVED" } } } },
} as const;

interface GlossaryCategoryRow {
  id: string;
  name: string;
  slug: string;
  _count: { terms: number };
}

function toGlossaryCategory(row: GlossaryCategoryRow): GlossaryCategory {
  return { id: row.id, name: row.name, slug: row.slug, termsCount: row._count.terms };
}

function hasPrismaCode(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

export class PrismaGlossaryCategoryRepository implements GlossaryCategoryRepository {
  constructor(private readonly prisma: GlossaryCategoryClient) {}

  async list(): Promise<GlossaryCategory[]> {
    const rows = await this.prisma.glossaryCategory.findMany({
      select: GLOSSARY_CATEGORY_SELECT,
      orderBy: [{ slug: "asc" }, { id: "asc" }],
    });

    return rows.map(toGlossaryCategory);
  }

  async findById(id: string): Promise<GlossaryCategory | null> {
    const row = await this.prisma.glossaryCategory.findUnique({
      where: { id },
      select: GLOSSARY_CATEGORY_SELECT,
    });

    return row ? toGlossaryCategory(row) : null;
  }

  async findBySlug(slug: string): Promise<GlossaryCategory | null> {
    const row = await this.prisma.glossaryCategory.findUnique({
      where: { slug },
      select: GLOSSARY_CATEGORY_SELECT,
    });

    return row ? toGlossaryCategory(row) : null;
  }

  async create(data: GlossaryCategoryData): Promise<GlossaryCategory> {
    try {
      const row = await this.prisma.glossaryCategory.create({
        data,
        select: GLOSSARY_CATEGORY_SELECT,
      });

      return toGlossaryCategory(row);
    } catch (error) {
      if (hasPrismaCode(error, "P2002")) {
        throw new DuplicateGlossaryCategoryError(data.name);
      }

      throw error;
    }
  }

  async update(id: string, data: GlossaryCategoryData): Promise<GlossaryCategory | null> {
    try {
      const row = await this.prisma.glossaryCategory.update({
        where: { id },
        data,
        select: GLOSSARY_CATEGORY_SELECT,
      });

      return toGlossaryCategory(row);
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return null;
      }

      if (hasPrismaCode(error, "P2002")) {
        throw new DuplicateGlossaryCategoryError(data.name);
      }

      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.glossaryCategory.delete({ where: { id } });

      return true;
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return false;
      }

      throw error;
    }
  }
}
