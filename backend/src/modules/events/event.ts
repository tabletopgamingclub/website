export interface CreateEventInput {
  title: string;
  description: string | null;
  date: Date;
}

export interface EventSummary {
  id: string;
  title: string;
  description: string | null;
  date: Date;
  createdAt: Date;
  author: { id: string; name: string };
}
