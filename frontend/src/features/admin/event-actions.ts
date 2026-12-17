"use server";

import { revalidatePath } from "next/cache";

import {
  getApiMessage,
  ADMIN_REDIRECTS,
  handleActionError,
  pickFieldErrors,
} from "@/lib/action-errors";
import { createEventRequest, deleteEventRequest, updateEventRequest } from "@/features/events/api";
import { requireAdmin } from "@/lib/guards";
import type { EventFormState } from "./event-form-state";

const EVENT_ERROR_STATUSES = [404];

export interface DeleteEventState {
  error?: string;
  success?: boolean;
}

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function revalidateEventPaths(eventId?: string): void {
  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/events");
  revalidatePath("/studio");
  revalidatePath("/events");

  if (eventId) {
    const encodedId = encodeURIComponent(eventId);

    revalidatePath(`/events/${encodedId}`);
  }
}

export async function createEventAction(
  _previousState: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  const { token } = await requireAdmin();

  const values = {
    title: readField(formData, "title").trim(),
    description: readField(formData, "description").trim(),
    date: readField(formData, "date"),
  };

  try {
    await createEventRequest(token, values);
  } catch (error) {
    const apiError = handleActionError(error, ADMIN_REDIRECTS);
    const errors = pickFieldErrors(apiError, ["title", "description", "date"]);

    if (errors) {
      return { values, errors };
    }

    return {
      values,
      message: "No se pudo crear el evento. Intentá de nuevo en unos minutos.",
    };
  }

  revalidateEventPaths();

  return { success: true };
}

export async function updateEventAction(
  _previousState: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  const { token } = await requireAdmin();

  const eventId = readField(formData, "eventId");
  const values = {
    title: readField(formData, "title").trim(),
    description: readField(formData, "description").trim(),
    date: readField(formData, "date"),
  };

  try {
    await updateEventRequest(token, eventId, values);
  } catch (error) {
    const apiError = handleActionError(error, ADMIN_REDIRECTS);
    const errors = pickFieldErrors(apiError, ["title", "description", "date"]);

    if (errors) {
      return { values, errors };
    }

    return {
      values,
      message:
        getApiMessage(apiError, EVENT_ERROR_STATUSES, "No se pudo actualizar el evento.") ??
        "No se pudo actualizar el evento. Intentá de nuevo en unos minutos.",
    };
  }

  revalidateEventPaths(eventId);

  return { success: true };
}

export async function deleteEventAction(
  _previousState: DeleteEventState,
  formData: FormData,
): Promise<DeleteEventState> {
  const { token } = await requireAdmin();

  const eventId = readField(formData, "eventId");

  if (!eventId) {
    return { error: "No se pudo identificar el evento." };
  }

  try {
    await deleteEventRequest(token, eventId);
  } catch (error) {
    const apiError = handleActionError(error, ADMIN_REDIRECTS);

    return {
      error:
        getApiMessage(apiError, EVENT_ERROR_STATUSES, "No se pudo eliminar el evento.") ??
        "No se pudo eliminar el evento. Intentá de nuevo en unos minutos.",
    };
  }

  revalidateEventPaths(eventId);

  return { success: true };
}
