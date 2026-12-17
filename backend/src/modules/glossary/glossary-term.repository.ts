import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type {
  CreateGlossaryTermData,
  GlossaryTerm,
  GlossaryTermFilter,
  GlossaryTermOption,
  UpdateGlossaryTermData,
} from "./glossary-term.js";

export interface GlossaryTermRepository {
  list(
    filter: GlossaryTermFilter,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<GlossaryTerm>>;
  findById(id: string): Promise<GlossaryTerm | null>;
  findByNormalizedTerm(normalizedTerm: string): Promise<GlossaryTerm | null>;
  findBySlug(slug: string): Promise<GlossaryTerm | null>;
  findApprovedBySlug(slug: string): Promise<GlossaryTerm | null>;
  countApprovedByIds(ids: string[]): Promise<number>;
  listApprovedOptions(): Promise<GlossaryTermOption[]>;
  create(data: CreateGlossaryTermData): Promise<GlossaryTerm>;
  update(id: string, data: UpdateGlossaryTermData): Promise<GlossaryTerm>;
  delete(id: string): Promise<void>;
}
