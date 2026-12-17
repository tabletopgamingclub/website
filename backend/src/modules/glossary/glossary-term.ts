export type GlossaryTermStatus = "PENDING" | "APPROVED";

export interface GlossaryTermProposer {
  id: string;
  name: string;
  username: string;
}

export interface GlossaryTerm {
  id: string;
  slug: string;
  term: string;
  definition: string;
  externalUrl: string | null;
  status: GlossaryTermStatus;
  proposedBy: GlossaryTermProposer | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateGlossaryTermInput {
  term: string;
  definition: string;
  externalUrl: string | null;
}

export interface CreateGlossaryTermData {
  slug: string;
  term: string;
  normalizedTerm: string;
  definition: string;
  externalUrl: string | null;
  status: GlossaryTermStatus;
  proposedById?: string;
}

export interface UpdateGlossaryTermInput {
  term?: string;
  definition?: string;
  externalUrl?: string | null;
}

export interface UpdateGlossaryTermData {
  slug?: string;
  term?: string;
  normalizedTerm?: string;
  definition?: string;
  externalUrl?: string | null;
  status?: GlossaryTermStatus;
}

export interface GlossaryTermFilter {
  status: GlossaryTermStatus;
  proposedById?: string;
}

export type GlossaryProposalDecision = "APPROVED" | "REJECTED";
