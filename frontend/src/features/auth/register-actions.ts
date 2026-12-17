"use server";

import { getApiError } from "@/lib/api/errors";
import { registerRequest } from "@/features/auth/api";
import type { RegisterFormState } from "@/lib/types";

const FIELD_NAMES = ["username", "name", "password", "passwordConfirmation"] as const;

type FieldErrors = NonNullable<RegisterFormState["errors"]>;

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function pickFieldErrors(fieldErrors: Record<string, string>): FieldErrors {
  const errors: FieldErrors = {};

  for (const field of FIELD_NAMES) {
    if (fieldErrors[field]) {
      errors[field] = fieldErrors[field];
    }
  }

  return errors;
}

export async function registerAction(
  _previousState: RegisterFormState,
  formData: FormData,
): Promise<RegisterFormState> {
  const username = readField(formData, "username").trim();
  const name = readField(formData, "name").trim();
  const password = readField(formData, "password");
  const passwordConfirmation = readField(formData, "passwordConfirmation");
  const values = { username, name };

  try {
    await registerRequest({ username, name, password, passwordConfirmation });
  } catch (error) {
    const apiError = getApiError(error);

    if (apiError?.status === 400 && apiError.fieldErrors) {
      return { values, errors: pickFieldErrors(apiError.fieldErrors) };
    }

    if (apiError?.status === 409) {
      return {
        values,
        errors: { username: apiError.message ?? "Ese nombre de usuario ya está en uso." },
      };
    }

    return {
      values,
      message: "No se pudo enviar la solicitud. Intentá de nuevo en unos minutos.",
    };
  }

  return { success: true };
}
