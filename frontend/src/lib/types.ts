export interface ActivePenalty {
  id: string;
  reason: string;
  startsAt: string;
  endsAt: string;
  appliedById: string;
}

export interface GlossaryTermLink {
  id: string;
  slug: string;
  term: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  glossaryTerms: GlossaryTermLink[];
  createdAt: string;
  updatedAt: string;
}

export interface ActivityOwner {
  id: string;
  name: string;
  username: string;
}

export interface ActivityWithOwner extends Activity {
  owner: ActivityOwner;
}

export interface GlossaryCategoryRef {
  id: string;
  name: string;
  slug: string;
}

export interface GlossaryCategory extends GlossaryCategoryRef {
  termsCount: number;
}

export type GlossaryTermStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface GlossaryTerm {
  id: string;
  slug: string;
  term: string;
  definition: string;
  externalUrl: string | null;
  status: GlossaryTermStatus;
  category: GlossaryCategoryRef | null;
  proposedBy: { id: string; name: string; username: string } | null;
  createdAt: string;
}

export interface RegisterFormState {
  values?: {
    username: string;
    name: string;
  };
  errors?: {
    username?: string;
    name?: string;
    password?: string;
    passwordConfirmation?: string;
  };
  message?: string;
  success?: boolean;
}
