import "server-only";

import { api } from "./api";
import type { PaginatedResponse, PaginationMeta, PaginationParams } from "./pagination";

export interface EventSummary {
  id: string;
  title: string;
  description: string | null;
  date: string;
  createdAt: string;
  author: { id: string; name: string };
}

export interface CreateEventInput {
  title: string;
  description: string;
  date: string;
}

export type UpdateEventInput = Partial<CreateEventInput>;

export interface LinkedActivity {
  id: string;
  title: string;
  description: string;
  owner: { name: string };
}

export interface EventDetail extends EventSummary {
  activities: LinkedActivity[];
}

export async function getEventsRequest(
  token: string,
  params: PaginationParams = {},
): Promise<PaginatedResponse<EventSummary>> {
  const response = await api.get<{ events: EventSummary[]; pagination: PaginationMeta }>(
    "/events",
    {
      headers: { Authorization: `Bearer ${token}` },
      params: { ...params, scope: "all" },
    },
  );

  return { items: response.data.events, pagination: response.data.pagination };
}

export async function getUpcomingEventsRequest(
  params: PaginationParams = {},
): Promise<PaginatedResponse<EventDetail>> {
  const response = await api.get<{ events: EventDetail[]; pagination: PaginationMeta }>("/events", {
    params,
  });

  return { items: response.data.events, pagination: response.data.pagination };
}

export async function getEventRequest(eventId: string): Promise<EventDetail> {
  const response = await api.get<EventDetail>(`/events/${encodeURIComponent(eventId)}`);

  return response.data;
}

export async function createEventRequest(
  token: string,
  input: CreateEventInput,
): Promise<EventSummary> {
  const response = await api.post<EventSummary>("/events", input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export async function updateEventRequest(
  token: string,
  eventId: string,
  input: UpdateEventInput,
): Promise<EventDetail> {
  const response = await api.patch<EventDetail>(`/events/${encodeURIComponent(eventId)}`, input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export async function deleteEventRequest(token: string, eventId: string): Promise<void> {
  await api.delete(`/events/${encodeURIComponent(eventId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
