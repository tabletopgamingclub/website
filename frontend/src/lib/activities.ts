import { api } from "./api";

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

export async function getOwnActivitiesRequest(token: string): Promise<Activity[]> {
  const response = await api.get<{ activities: Activity[] }>("/activities/mine", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data.activities;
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
