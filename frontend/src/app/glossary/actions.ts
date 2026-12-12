"use server";

import { revalidatePath } from "next/cache";

import { getApiError } from "@/lib/backend";
import { createGlossaryTermRequest } from "@/lib/glossary";
import { getSessionToken } from "@/lib/session";

export interface GlossaryFormState {
  errors?: {
    term?: string;
    definition?: string;
  };
  message?: string;
  success?: boolean;
  values?: {
    term: string;
    definition: string;
  };
}

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

export async function createGlossaryTermAction(
  _previousState: GlossaryFormState,
  formData: FormData,
): Promise<GlossaryFormState> {
  const values = {
    term: readField(formData, "term").trim(),
    definition: readField(formData, "definition").trim(),
  };
  const token = await getSessionToken();

  if (!token) {
    return {
      values,
      message: "Tu sesión venció. Volvé a iniciar sesión para agregar términos.",
    };
  }

  try {
    await createGlossaryTermRequest(token, values);
  } catch (error) {
    const apiError = getApiError(error);

    if (apiError?.status === 400) {
      if (apiError.fieldErrors) {
        return {
          values,
          errors: {
            term: apiError.fieldErrors.term,
            definition: apiError.fieldErrors.definition,
          },
        };
      }

      return {
        values,
        message: apiError.message ?? "El término no es válido.",
      };
    }

    if (apiError?.status === 409) {
      return {
        values,
        errors: {
          term:
            apiError.fieldErrors?.term ??
            apiError.message ??
            "Ese término ya existe en el glosario.",
        },
      };
    }

    if (apiError?.status === 401) {
      return {
        values,
        message: "Tu sesión venció. Volvé a iniciar sesión para agregar términos.",
      };
    }

    if (apiError?.status === 403) {
      return {
        values,
        message: "No tenés permisos para agregar términos al glosario.",
      };
    }

    return {
      values,
      message: "No se pudo agregar el término. Intentá de nuevo en unos minutos.",
    };
  }

  revalidatePath("/glossary");

  return { success: true };
}
