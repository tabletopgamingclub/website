import "server-only";

import { api } from "./api";
import type { PaginatedResponse, PaginationMeta, PaginationParams } from "./pagination";
import type { Activity, ActivityWithOwner } from "./types";

export interface CreateActivityInput {
  title: string;
  description: string;
  glossaryTermIds?: string[];
}

export type UpdateActivityInput = Partial<CreateActivityInput>;

export async function createActivityRequest(
  token: string,
  input: CreateActivityInput,
): Promise<Activity> {
  const response = await api.post<Activity>("/activities", input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export async function updateActivityRequest(
  token: string,
  activityId: string,
  input: UpdateActivityInput,
): Promise<Activity> {
  const response = await api.patch<Activity>(
    `/activities/${encodeURIComponent(activityId)}`,
    input,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  return response.data;
}

export async function deleteActivityRequest(token: string, activityId: string): Promise<void> {
  await api.delete(`/activities/${encodeURIComponent(activityId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function getOwnActivitiesRequest(token: string): Promise<Activity[]> {
  const response = await api.get<{ activities: Activity[] }>("/activities/mine", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data.activities;
}

export async function getAllActivitiesRequest(
  token: string,
  params: PaginationParams = {},
): Promise<PaginatedResponse<ActivityWithOwner>> {
  const response = await api.get<{ activities: ActivityWithOwner[]; pagination: PaginationMeta }>(
    "/activities",
    {
      headers: { Authorization: `Bearer ${token}` },
      params,
    },
  );

  return { items: response.data.activities, pagination: response.data.pagination };
}

export async function linkActivityRequest(
  token: string,
  activityId: string,
  eventId: string,
): Promise<void> {
  await api.put(
    `/activities/${encodeURIComponent(activityId)}/events/${encodeURIComponent(eventId)}`,
    undefined,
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
