export interface ActivePenalty {
  id: string;
  reason: string;
  startsAt: string;
  endsAt: string;
  appliedById: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface GlossaryTerm {
  id: string;
  slug: string;
  term: string;
  definition: string;
}
