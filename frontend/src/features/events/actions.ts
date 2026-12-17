"use server";

import { revalidatePath } from "next/cache";

import { getApiMessage, handleActionError, SESSION_REDIRECTS } from "@/lib/action-errors";
import { attendEventRequest, leaveEventRequest } from "@/features/events/api";
import { requireSession } from "@/lib/guards";

export interface AttendanceState {
  error?: string;
}

const EXPECTED_ERROR_STATUSES = [404, 409];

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
