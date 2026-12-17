"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createActivityRequest } from "@/lib/activities";
import {
  getApiMessage,
  handleActionError,
  pickFieldErrors,
  SESSION_REDIRECTS,
} from "@/lib/action-errors";
import { getSessionToken } from "@/lib/session";

export interface CreateActivityFormState {
  errors?: {
    title?: string;
    description?: string;
  };
  message?: string;
  success?: boolean;
  values?: {
    title: string;
    description: string;
  };
}

const CREATE_ACTIVITY_FALLBACK = "No se pudo crear la actividad. Intentá de nuevo en unos minutos.";

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

export async function createActivityAction(
  _previousState: CreateActivityFormState,
  formData: FormData,
): Promise<CreateActivityFormState> {
  const token = await getSessionToken();

  if (!token) {
    redirect("/login");
  }

  const values = {
    title: readField(formData, "title").trim(),
    description: readField(formData, "description").trim(),
  };

  try {
    await createActivityRequest(token, values);
  } catch (error) {
    const apiError = handleActionError(error, SESSION_REDIRECTS);
    const errors = pickFieldErrors(apiError, ["title", "description"]);

    if (errors) {
      return { values, errors };
    }

    return {
      values,
      message: getApiMessage(apiError, [403], CREATE_ACTIVITY_FALLBACK) ?? CREATE_ACTIVITY_FALLBACK,
    };
  }

  revalidatePath("/studio/activities");

  return { success: true };
}
