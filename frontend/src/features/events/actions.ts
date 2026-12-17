"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { linkActivityRequest, unlinkActivityRequest } from "@/features/activities/api";
import { getApiMessage, handleActionError, SESSION_REDIRECTS } from "@/lib/action-errors";
import { attendEventRequest, leaveEventRequest } from "@/features/events/api";
import { requireSession } from "@/lib/guards";
import { getSessionToken } from "@/lib/session";

export interface AttendanceState {
  error?: string;
}

export interface ActivityLinkState {
  error?: string;
  success?: boolean;
}

const EXPECTED_ERROR_STATUSES = [404, 409];
const ACTIVITY_LINK_ERROR_STATUSES = [400, 403, 404, 409];

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function revalidateEventPaths(eventId: string): void {
  const encodedId = encodeURIComponent(eventId);

  revalidatePath("/events");
  revalidatePath(`/events/${encodedId}`);
  revalidatePath(`/studio/events/${encodedId}`);
  revalidatePath("/studio/admin/events");
}

function toActivityLinkErrorState(error: unknown, fallback: string): ActivityLinkState {
  const apiError = handleActionError(error, SESSION_REDIRECTS);

  return {
    error:
      getApiMessage(apiError, ACTIVITY_LINK_ERROR_STATUSES, fallback) ??
      `${fallback} Intentá de nuevo en unos minutos.`,
  };
}

export async function changeAttendanceAction(
  _previousState: AttendanceState,
  formData: FormData,
): Promise<AttendanceState> {
  const { token } = await requireSession();
  const eventId = readField(formData, "eventId");
  const intent = readField(formData, "intent");
  const fallback =
    intent === "leave" ? "No se pudo cancelar tu asistencia." : "No se pudo anotarte al evento.";

  try {
    if (intent === "leave") {
      await leaveEventRequest(token, eventId);
    } else {
      await attendEventRequest(token, eventId);
    }
  } catch (error) {
    const apiError = handleActionError(error, SESSION_REDIRECTS);

    return {
      error:
        getApiMessage(apiError, EXPECTED_ERROR_STATUSES, fallback) ??
        `${fallback} Intentá de nuevo en unos minutos.`,
    };
  }

  revalidateEventPaths(eventId);

  return {};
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
    return toActivityLinkErrorState(error, "No se pudo vincular la actividad.");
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
    return toActivityLinkErrorState(error, "No se pudo desvincular la actividad.");
  }

  revalidateEventPaths(eventId);

  return { success: true };
}
