import type { GlossaryCategoryRef } from "../glossary-categories/glossary-category.js";

export type GlossaryTermStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface GlossaryTermProposer {
  id: string;
  name: string;
  username: string;
}

export interface GlossaryTermOption {
  id: string;
  slug: string;
  term: string;
}

export interface GlossaryTerm {
  id: string;
  slug: string;
  term: string;
  definition: string;
  externalUrl: string | null;
  status: GlossaryTermStatus;
  category: GlossaryCategoryRef | null;
  proposedBy: GlossaryTermProposer | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateGlossaryTermInput {
  term: string;
  definition: string;
  externalUrl: string | null;
  categoryId: string | null;
}

export interface CreateGlossaryTermData {
  slug: string;
  term: string;
  normalizedTerm: string;
  definition: string;
  externalUrl: string | null;
  categoryId: string | null;
  status: GlossaryTermStatus;
  proposedById?: string;
}

export interface UpdateGlossaryTermInput {
  term?: string;
  definition?: string;
  externalUrl?: string | null;
  categoryId?: string | null;
}

export interface UpdateGlossaryTermData {
  slug?: string;
  term?: string;
  normalizedTerm?: string;
  definition?: string;
  externalUrl?: string | null;
  categoryId?: string | null;
  status?: GlossaryTermStatus;
}

export interface GlossaryTermFilter {
  status: GlossaryTermStatus;
  proposedById?: string;
  categorySlug?: string;
  search?: string;
}

export interface GlossaryTermSearch {
  categorySlug?: string;
  search?: string;
}

export type GlossaryProposalDecision = "APPROVED" | "REJECTED";
