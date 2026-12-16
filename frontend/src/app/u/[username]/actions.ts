"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getApiError } from "@/lib/api-errors";
import { updateProfileRequest, type AuthenticatedUser } from "@/lib/profile";
import { clearSession, getCurrentUser, getSessionToken } from "@/lib/session";
import { getUserPanelPath } from "@/lib/user-paths";

export interface ProfileFormState {
  errors?: {
    name?: string;
    username?: string;
  };
  message?: string;
  success?: boolean;
  values?: {
    name: string;
    username: string;
  };
}

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}

export async function updateProfileAction(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const token = await getSessionToken();
  const currentUser = await getCurrentUser();

  if (!token || !currentUser) {
    redirect("/login");
  }

  const values = {
    name: readField(formData, "name").trim(),
    username: readField(formData, "username").trim(),
  };

  let updatedUser: AuthenticatedUser;

  try {
    updatedUser = await updateProfileRequest(token, values);
  } catch (error) {
    const apiError = getApiError(error);

    if (apiError?.status === 401) {
      redirect("/login");
    }

    if (apiError?.status === 400 && apiError.fieldErrors) {
      return {
        values,
        errors: {
          name: apiError.fieldErrors.name,
          username: apiError.fieldErrors.username,
        },
      };
    }

    if (apiError?.status === 409) {
      return {
        values,
        errors: { username: apiError.message ?? "Ese nombre de usuario ya está en uso." },
      };
    }

    return {
      values,
      message: "No se pudo guardar el perfil. Intentá de nuevo en unos minutos.",
    };
  }

  if (updatedUser.username !== currentUser.username) {
    redirect(getUserPanelPath(updatedUser.username));
  }

  revalidatePath(getUserPanelPath(updatedUser.username));

  return { values, success: true };
}
