"use server";

import { redirect } from "next/navigation";

import { ADMIN_REDIRECTS, handleActionError, pickFieldErrors } from "@/lib/action-errors";
import { requireAdmin } from "@/lib/guards";
import { createEventRequest } from "@/lib/events";

export interface EventFormState {
  errors?: {
    title?: string;
    description?: string;
    date?: string;
  };
  message?: string;
  values?: {
    title: string;
    description: string;
    date: string;
  };
}

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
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

  redirect("/studio/admin/events");
}
