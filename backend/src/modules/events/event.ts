export interface Event {
  id: string;
  title: string;
  description: string | null;
  date: Date;
}

export type CreateEventInput = Pick<Event, "title" | "description" | "date">;

export type UpdateEventInput = Partial<CreateEventInput>;

export interface EventSummary extends Event {
  createdAt: Date;
  author: { id: string; name: string };
}

export interface LinkedActivity {
  id: string;
  title: string;
  description: string;
  glossaryTerms: { id: string; slug: string; term: string }[];
  owner: { name: string };
}

export interface EventDetail extends EventSummary {
  activities: LinkedActivity[];
  attendeesCount: number;
}

export type EventListScope = "upcoming" | "all";

export interface EventListFilter {
  from?: Date;
  to?: Date;
}

export interface EventDateRange {
  from: Date;
  to: Date;
}
