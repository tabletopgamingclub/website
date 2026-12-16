import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type {
  CreateGlossaryTermData,
  GlossaryTerm,
  UpdateGlossaryTermData,
} from "./glossary-term.js";

export interface GlossaryTermRepository {
  list(pagination: PaginationParams): Promise<PaginatedResult<GlossaryTerm>>;
  findById(id: string): Promise<GlossaryTerm | null>;
  findByNormalizedTerm(normalizedTerm: string): Promise<GlossaryTerm | null>;
  findBySlug(slug: string): Promise<GlossaryTerm | null>;
  create(data: CreateGlossaryTermData): Promise<GlossaryTerm>;
  update(id: string, data: UpdateGlossaryTermData): Promise<GlossaryTerm>;
  delete(id: string): Promise<void>;
}
