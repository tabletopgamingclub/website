"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { handleActionError, pickFieldErrors, SESSION_REDIRECTS } from "@/lib/action-errors";
import { requireSession } from "@/lib/guards";
import { updateProfileRequest } from "@/features/auth/profile";
import { clearSession } from "@/lib/session";
import { getUserPanelPath, getUserProfilePath } from "@/lib/user-paths";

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
  redirect("/");
}

export async function updateProfileAction(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const { token } = await requireSession();

  const values = {
    name: readField(formData, "name").trim(),
    username: readField(formData, "username").trim(),
  };

  try {
    await updateProfileRequest(token, values);
  } catch (error) {
    const apiError = handleActionError(error, SESSION_REDIRECTS);
    const errors = pickFieldErrors(apiError, ["name", "username"]);

    if (errors) {
      return { values, errors };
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

  revalidatePath(getUserPanelPath());
  revalidatePath(getUserProfilePath());

  return { values, success: true };
}
