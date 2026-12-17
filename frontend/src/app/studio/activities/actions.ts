"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createActivityRequest } from "@/lib/activities";
import { getApiError } from "@/lib/api-errors";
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
    const apiError = getApiError(error);

    if (apiError?.status === 401) {
      redirect("/login");
    }

    if (apiError?.status === 403 && apiError.message) {
      return { values, message: apiError.message };
    }

    if (apiError?.status === 400 && apiError.fieldErrors) {
      return {
        values,
        errors: {
          title: apiError.fieldErrors.title,
          description: apiError.fieldErrors.description,
        },
      };
    }

    return {
      values,
      message: "No se pudo crear la actividad. Intentá de nuevo en unos minutos.",
    };
  }

  revalidatePath("/studio/activities");

  return { success: true };
}
