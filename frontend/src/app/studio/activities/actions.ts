"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

<<<<<<< HEAD:frontend/src/app/studio/activities/actions.ts
import { createActivityRequest } from "@/lib/activities";
import { getApiError } from "@/lib/api-errors";
=======
import {
  createActivityRequest,
  deleteActivityRequest,
  getApiError,
  updateActivityRequest,
} from "@/lib/backend";
>>>>>>> 6841d13 (feat(activities): editar y eliminar actividades propias (US-11)):frontend/src/app/profile/activities/actions.ts
import { getSessionToken } from "@/lib/session";

export interface ActivityFormState {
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

export type CreateActivityFormState = ActivityFormState;

export interface DeleteActivityState {
  error?: string;
  success?: boolean;
}

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

export async function createActivityAction(
  _previousState: ActivityFormState,
  formData: FormData,
): Promise<ActivityFormState> {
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

export async function updateActivityAction(
  _previousState: ActivityFormState,
  formData: FormData,
): Promise<ActivityFormState> {
  const token = await getSessionToken();

  if (!token) {
    redirect("/login");
  }

  const activityId = readField(formData, "activityId");
  const values = {
    title: readField(formData, "title").trim(),
    description: readField(formData, "description").trim(),
  };

  try {
    await updateActivityRequest(token, activityId, values);
  } catch (error) {
    const apiError = getApiError(error);

    if (apiError?.status === 401) {
      redirect("/login");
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

    if (apiError?.status === 403 || apiError?.status === 404) {
      return {
        values,
        message: apiError.message ?? "No se pudo actualizar la actividad.",
      };
    }

    return {
      values,
      message: "No se pudo actualizar la actividad. Intentá de nuevo en unos minutos.",
    };
  }

  revalidatePath("/profile/activities");
  revalidatePath("/events");

  return { success: true };
}

export async function deleteActivityAction(
  _previousState: DeleteActivityState,
  formData: FormData,
): Promise<DeleteActivityState> {
  const token = await getSessionToken();

  if (!token) {
    redirect("/login");
  }

  const activityId = readField(formData, "activityId");

  try {
    await deleteActivityRequest(token, activityId);
  } catch (error) {
    const apiError = getApiError(error);

    if (apiError?.status === 401) {
      redirect("/login");
    }

    if (apiError?.status === 403 || apiError?.status === 404) {
      return { error: apiError.message ?? "No se pudo eliminar la actividad." };
    }

    return { error: "No se pudo eliminar la actividad. Intentá de nuevo en unos minutos." };
  }

  revalidatePath("/profile/activities");
  revalidatePath("/events");

  return { success: true };
}
