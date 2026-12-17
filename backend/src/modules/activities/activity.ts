export interface ActivityGlossaryTerm {
  id: string;
  slug: string;
  term: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  glossaryTerms: ActivityGlossaryTerm[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateActivityData {
  title: string;
  description: string;
  glossaryTermIds?: string[];
}

export interface UpdateActivityData {
  title?: string;
  description?: string;
  glossaryTermIds?: string[];
}

export interface ActivityOwner {
  id: string;
  name: string;
  username: string;
}

export interface ActivityWithOwner extends Activity {
  owner: ActivityOwner;
}
