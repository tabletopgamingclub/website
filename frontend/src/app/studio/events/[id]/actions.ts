"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { linkActivityRequest, unlinkActivityRequest } from "@/lib/activities";
import { getApiError } from "@/lib/api-errors";
import { getSessionToken } from "@/lib/session";

export interface ActivityLinkState {
  error?: string;
  success?: boolean;
}

const EXPECTED_ERROR_STATUSES = new Set([400, 403, 404, 409]);

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function toErrorState(error: unknown, fallback: string): ActivityLinkState {
  const apiError = getApiError(error);

  if (apiError?.status === 401) {
    redirect("/login");
  }

  if (apiError && EXPECTED_ERROR_STATUSES.has(apiError.status)) {
    return { error: apiError.message ?? fallback };
  }

  return { error: `${fallback} Intentá de nuevo en unos minutos.` };
}

function revalidateEventPaths(eventId: string): void {
  const encodedId = encodeURIComponent(eventId);

  revalidatePath(`/studio/events/${encodedId}`);
  revalidatePath(`/events/${encodedId}`);
}

export async function linkActivityAction(
  _previousState: ActivityLinkState,
  formData: FormData,
): Promise<ActivityLinkState> {
  const token = await getSessionToken();

  if (!token) {
    redirect("/login");
  }

  const eventId = readField(formData, "eventId");
  const activityId = readField(formData, "activityId");

  if (!activityId) {
    return { error: "Elegí una actividad." };
  }

  try {
    await linkActivityRequest(token, activityId, eventId);
  } catch (error) {
    return toErrorState(error, "No se pudo vincular la actividad.");
  }

  revalidateEventPaths(eventId);

  return { success: true };
}

export async function unlinkActivityAction(
  _previousState: ActivityLinkState,
  formData: FormData,
): Promise<ActivityLinkState> {
  const token = await getSessionToken();

  if (!token) {
    redirect("/login");
  }

  const eventId = readField(formData, "eventId");
  const activityId = readField(formData, "activityId");

  try {
    await unlinkActivityRequest(token, activityId, eventId);
  } catch (error) {
    return toErrorState(error, "No se pudo desvincular la actividad.");
  }

  revalidateEventPaths(eventId);

  return { success: true };
}
