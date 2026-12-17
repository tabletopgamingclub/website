"use server";

import { revalidatePath } from "next/cache";

import {
  getApiMessage,
  getStatusMessage,
  handleActionError,
  pickFieldErrors,
} from "@/lib/action-errors";
import { requireAdmin } from "@/lib/guards";
import { createGlossaryTermRequest } from "@/lib/glossary";

export interface GlossaryFormState {
  errors?: {
    term?: string;
    definition?: string;
    externalUrl?: string;
    categoryId?: string;
  };
  message?: string;
  success?: boolean;
  values?: {
    term: string;
    definition: string;
    externalUrl: string;
    categoryId: string;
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
  const { token } = await requireAdmin();
  const values = {
    term: readField(formData, "term").trim(),
    definition: readField(formData, "definition").trim(),
    externalUrl: readField(formData, "externalUrl").trim(),
    categoryId: readField(formData, "categoryId"),
  };

  try {
    await createGlossaryTermRequest(token, values);
  } catch (error) {
    const apiError = handleActionError(error);
    const errors = pickFieldErrors(apiError, ["term", "definition", "externalUrl", "categoryId"]);

    if (errors) {
      return { values, errors };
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

    return {
      values,
      message:
        getApiMessage(apiError, [400], "El término no es válido.") ??
        getStatusMessage(apiError, {
          401: "Tu sesión venció. Volvé a iniciar sesión para agregar términos.",
          403: "No tenés permisos para agregar términos al glosario.",
        }) ??
        "No se pudo agregar el término. Intentá de nuevo en unos minutos.",
    };
  }

  revalidatePath("/glossary");
  revalidatePath("/studio/admin");

  return { success: true };
}
