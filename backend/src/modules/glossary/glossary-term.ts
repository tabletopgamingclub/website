export interface GlossaryTerm {
  id: string;
  slug: string;
  term: string;
  definition: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateGlossaryTermInput {
  term: string;
  definition: string;
}

export interface CreateGlossaryTermData {
  slug: string;
  term: string;
  normalizedTerm: string;
  definition: string;
}

export interface UpdateGlossaryTermInput {
  term?: string;
  definition?: string;
}

export interface UpdateGlossaryTermData {
  slug?: string;
  term?: string;
  normalizedTerm?: string;
  definition?: string;
}
