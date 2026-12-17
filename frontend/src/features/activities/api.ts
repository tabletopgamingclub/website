import "server-only";

import { api, authHeaders } from "@/lib/api/client";
import type { PaginatedResponse, PaginationMeta, PaginationParams } from "@/lib/pagination";
import type { Activity, ActivityWithOwner } from "@/lib/types";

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
    ...authHeaders(token),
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
      ...authHeaders(token),
    },
  );

  return response.data;
}

export async function deleteActivityRequest(token: string, activityId: string): Promise<void> {
  await api.delete(`/activities/${encodeURIComponent(activityId)}`, {
    ...authHeaders(token),
  });
}

export async function getOwnActivitiesRequest(token: string): Promise<Activity[]> {
  const response = await api.get<{ activities: Activity[] }>("/activities/mine", {
    ...authHeaders(token),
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
      ...authHeaders(token),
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
    authHeaders(token),
  );
}

export async function unlinkActivityRequest(
  token: string,
  activityId: string,
  eventId: string,
): Promise<void> {
  await api.delete(
    `/activities/${encodeURIComponent(activityId)}/events/${encodeURIComponent(eventId)}`,
    authHeaders(token),
  );
}
