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

export interface ActivityOwner {
  id: string;
  name: string;
  username: string;
}

export interface ActivityWithOwner extends Activity {
  owner: ActivityOwner;
}

export type GlossaryTermStatus = "PENDING" | "APPROVED";

export interface GlossaryTerm {
  id: string;
  slug: string;
  term: string;
  definition: string;
  externalUrl: string | null;
  status: GlossaryTermStatus;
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
