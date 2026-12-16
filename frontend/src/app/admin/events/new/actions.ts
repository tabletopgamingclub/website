"use server";

import { redirect } from "next/navigation";

import { getApiError } from "@/lib/api-errors";
import { createEventRequest } from "@/lib/events";
import { getSessionToken } from "@/lib/session";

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
  const token = await getSessionToken();

  if (!token) {
    redirect("/login");
  }

  const values = {
    title: readField(formData, "title").trim(),
    description: readField(formData, "description").trim(),
    date: readField(formData, "date"),
  };

  try {
    await createEventRequest(token, values);
  } catch (error) {
    const apiError = getApiError(error);

    if (apiError?.status === 401) {
      redirect("/login");
    }

    if (apiError?.status === 403) {
      redirect("/u");
    }

    if (apiError?.status === 400 && apiError.fieldErrors) {
      return {
        values,
        errors: {
          title: apiError.fieldErrors.title,
          description: apiError.fieldErrors.description,
          date: apiError.fieldErrors.date,
        },
      };
    }

    return {
      values,
      message: "No se pudo crear el evento. Intentá de nuevo en unos minutos.",
    };
  }

  redirect("/admin/events");
}
