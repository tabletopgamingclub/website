"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { linkActivityRequest, unlinkActivityRequest } from "@/features/activities/api";
import { getApiMessage, handleActionError, SESSION_REDIRECTS } from "@/lib/action-errors";
import { getSessionToken } from "@/lib/session";

export interface ActivityLinkState {
  error?: string;
  success?: boolean;
}

const EXPECTED_ERROR_STATUSES = [400, 403, 404, 409];

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function toErrorState(error: unknown, fallback: string): ActivityLinkState {
  const apiError = handleActionError(error, SESSION_REDIRECTS);

  return {
    error:
      getApiMessage(apiError, EXPECTED_ERROR_STATUSES, fallback) ??
      `${fallback} Intentá de nuevo en unos minutos.`,
  };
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
