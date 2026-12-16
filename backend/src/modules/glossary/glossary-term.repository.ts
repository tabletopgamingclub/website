import type { CreateGlossaryTermData, GlossaryTerm } from "./glossary-term.js";

export interface GlossaryTermRepository {
  list(): Promise<GlossaryTerm[]>;
  findByNormalizedTerm(normalizedTerm: string): Promise<GlossaryTerm | null>;
  findBySlug(slug: string): Promise<GlossaryTerm | null>;
  create(data: CreateGlossaryTermData): Promise<GlossaryTerm>;
}
