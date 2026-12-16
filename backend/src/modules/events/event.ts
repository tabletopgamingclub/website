export interface Event {
  id: string;
  title: string;
  description: string | null;
  date: Date;
}

export type CreateEventInput = Pick<Event, "title" | "description" | "date">;

export interface EventSummary extends Event {
  createdAt: Date;
  author: { id: string; name: string };
}
