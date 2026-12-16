import axios from "axios";

import { api } from "./api";
import type { PaginatedResponse, PaginationMeta, PaginationParams } from "./pagination";
import type { UserRole } from "./roles";

export interface ActivePenalty {
  id: string;
  reason: string;
  startsAt: string;
  endsAt: string;
  appliedById: string;
}

export interface AuthenticatedUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  activePenalty?: ActivePenalty | null;
}

export interface LoginResponse {
  token: string;
  expiresIn: number;
  user: AuthenticatedUser;
}

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  createdAt: string;
  activePenalty?: ActivePenalty | null;
}

export interface ApplyPenaltyInput {
  reason: string;
  durationDays: number;
}

export async function loginRequest(username: string, password: string): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>("/auth/login", { username, password });

  return response.data;
}

export async function getProfileRequest(token: string): Promise<AuthenticatedUser> {
  const response = await api.get<AuthenticatedUser>("/profile", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export async function getAdminUsersRequest(
  token: string,
  params: PaginationParams = {},
): Promise<PaginatedResponse<AdminUser>> {
  const response = await api.get<{ users: AdminUser[]; pagination: PaginationMeta }>(
    "/admin/users",
    {
      headers: { Authorization: `Bearer ${token}` },
      params,
    },
  );

  return { items: response.data.users, pagination: response.data.pagination };
}

export async function applyPenaltyRequest(
  token: string,
  userId: string,
  input: ApplyPenaltyInput,
): Promise<ActivePenalty> {
  const response = await api.post<{ penalty: ActivePenalty }>(
    `/admin/users/${userId}/penalties`,
    input,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  return response.data.penalty;
}

export async function revokePenaltyRequest(
  token: string,
  userId: string,
  penaltyId: string,
): Promise<void> {
  await api.delete(`/admin/users/${userId}/penalties/${penaltyId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function isUnauthorizedError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

export function isForbiddenError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 403;
}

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

export async function createEventRequest(
  token: string,
  input: CreateEventInput,
): Promise<EventSummary> {
  const response = await api.post<EventSummary>("/events", input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export interface UpdateProfileInput {
  name: string;
  username: string;
}

export async function updateProfileRequest(
  token: string,
  input: UpdateProfileInput,
): Promise<AuthenticatedUser> {
  const response = await api.patch<AuthenticatedUser>("/profile", input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateActivityInput {
  title: string;
  description: string;
}

export async function createActivityRequest(
  token: string,
  input: CreateActivityInput,
): Promise<Activity> {
  const response = await api.post<Activity>("/activities", input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export async function updateUserRoleRequest(
  token: string,
  userId: string,
  role: UserRole,
): Promise<AuthenticatedUser> {
  const response = await api.patch<AuthenticatedUser>(
    `/admin/users/${encodeURIComponent(userId)}/role`,
    { role },
    { headers: { Authorization: `Bearer ${token}` } },
  );

  return response.data;
}

export async function getOwnActivitiesRequest(token: string): Promise<Activity[]> {
  const response = await api.get<{ activities: Activity[] }>("/activities/mine", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data.activities;
}

export interface LinkedActivity {
  id: string;
  title: string;
  description: string;
  owner: { name: string };
}

export interface EventDetail extends EventSummary {
  activities: LinkedActivity[];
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

export async function linkActivityRequest(
  token: string,
  activityId: string,
  eventId: string,
): Promise<void> {
  await api.post(
    `/activities/${encodeURIComponent(activityId)}/events`,
    { eventId },
    { headers: { Authorization: `Bearer ${token}` } },
  );
}

export async function unlinkActivityRequest(
  token: string,
  activityId: string,
  eventId: string,
): Promise<void> {
  await api.delete(
    `/activities/${encodeURIComponent(activityId)}/events/${encodeURIComponent(eventId)}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
}

interface ApiErrorBody {
  error?: { code?: string; message?: string; details?: unknown };
}

export interface ApiError {
  status: number;
  message?: string;
  fieldErrors?: Record<string, string>;
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

export function getApiError(error: unknown): ApiError | null {
  if (!axios.isAxiosError<ApiErrorBody>(error) || !error.response) {
    return null;
  }

  const { status, data } = error.response;
  const details = data?.error?.details;

  return {
    status,
    message: data?.error?.message,
    fieldErrors: isStringRecord(details) ? details : undefined,
  };
}
