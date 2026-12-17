import type { GlossaryCategory, GlossaryCategoryData } from "./glossary-category.js";

export interface GlossaryCategoryRepository {
  list(): Promise<GlossaryCategory[]>;
  findById(id: string): Promise<GlossaryCategory | null>;
  findBySlug(slug: string): Promise<GlossaryCategory | null>;
  create(data: GlossaryCategoryData): Promise<GlossaryCategory>;
  update(id: string, data: GlossaryCategoryData): Promise<GlossaryCategory | null>;
  delete(id: string): Promise<boolean>;
}
