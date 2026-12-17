import "server-only";

import { api } from "./api";
import type { PaginatedResponse, PaginationMeta, PaginationParams } from "./pagination";
import type { GlossaryTermLink } from "./types";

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
  glossaryTerms: GlossaryTermLink[];
  owner: { name: string };
}

export interface EventDetail extends EventSummary {
  activities: LinkedActivity[];
  attendeesCount: number;
}

export interface EventAttendee {
  id: string;
  name: string;
  username: string;
  signedUpAt: string;
}

export async function getEventsRequest(
  token: string,
  params: PaginationParams = {},
): Promise<PaginatedResponse<EventDetail>> {
  const response = await api.get<{ events: EventDetail[]; pagination: PaginationMeta }>("/events", {
    headers: { Authorization: `Bearer ${token}` },
    params: { ...params, scope: "all" },
  });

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

export async function getEventsByMonthRequest(month: string): Promise<EventDetail[]> {
  const response = await api.get<{ events: EventDetail[] }>("/events", {
    params: { month, limit: 100 },
  });

  return response.data.events;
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

function authHeaders(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

export async function getEventAttendanceRequest(token: string, eventId: string): Promise<boolean> {
  const response = await api.get<{ isAttending: boolean }>(
    `/events/${encodeURIComponent(eventId)}/attendance/me`,
    authHeaders(token),
  );

  return response.data.isAttending;
}

export async function attendEventRequest(token: string, eventId: string): Promise<void> {
  await api.post(`/events/${encodeURIComponent(eventId)}/attendance/me`, {}, authHeaders(token));
}

export async function leaveEventRequest(token: string, eventId: string): Promise<void> {
  await api.delete(`/events/${encodeURIComponent(eventId)}/attendance/me`, authHeaders(token));
}

export async function getEventAttendeesRequest(
  token: string,
  eventId: string,
): Promise<EventAttendee[]> {
  const response = await api.get<{ attendees: EventAttendee[] }>(
    `/events/${encodeURIComponent(eventId)}/attendees`,
    authHeaders(token),
  );

  return response.data.attendees;
}
