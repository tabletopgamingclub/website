"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  createActivityRequest,
  deleteActivityRequest,
  updateActivityRequest,
} from "@/features/activities/api";
import { getApiError } from "@/lib/api/errors";
import {
  getApiMessage,
  handleActionError,
  pickFieldErrors,
  SESSION_REDIRECTS,
} from "@/lib/action-errors";
import { getSessionToken } from "@/lib/session";

export interface ActivityFormState {
  errors?: {
    title?: string;
    description?: string;
    glossaryTermIds?: string;
  };
  message?: string;
  success?: boolean;
  values?: {
    title: string;
    description: string;
    glossaryTermIds?: string[];
  };
}

export type CreateActivityFormState = ActivityFormState;

export interface DeleteActivityState {
  error?: string;
  success?: boolean;
}

const CREATE_ACTIVITY_FALLBACK = "No se pudo crear la actividad. Intentá de nuevo en unos minutos.";

function readGlossaryTermIds(formData: FormData): string[] | undefined {
  if (!formData.has("glossaryTermsIncluded")) {
    return undefined;
  }

  return formData
    .getAll("glossaryTermIds")
    .filter((value): value is string => typeof value === "string");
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
    glossaryTermIds: readGlossaryTermIds(formData),
  };

  try {
    await createActivityRequest(token, values);
  } catch (error) {
    const apiError = handleActionError(error, SESSION_REDIRECTS);
    const errors = pickFieldErrors(apiError, ["title", "description", "glossaryTermIds"]);

    if (errors) {
      return { values, errors };
    }

    return {
      values,
      message: getApiMessage(apiError, [403], CREATE_ACTIVITY_FALLBACK) ?? CREATE_ACTIVITY_FALLBACK,
    };
  }

  revalidatePath("/studio/activities");
  revalidatePath("/studio");
  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/activities");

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
    glossaryTermIds: readGlossaryTermIds(formData),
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
          glossaryTermIds: apiError.fieldErrors.glossaryTermIds,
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

  revalidatePath("/studio/activities");
  revalidatePath("/studio");
  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/activities");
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

  revalidatePath("/studio/activities");
  revalidatePath("/studio");
  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/activities");
  revalidatePath("/events");

  return { success: true };
}
