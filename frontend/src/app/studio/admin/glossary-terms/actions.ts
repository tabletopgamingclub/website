"use server";

import { revalidatePath } from "next/cache";

import { getApiError } from "@/lib/api-errors";
import { requireAdmin } from "@/lib/guards";
import { deleteGlossaryTermRequest, updateGlossaryTermRequest } from "@/lib/glossary";

export interface GlossaryEditState {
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

export interface GlossaryDeleteState {
  error?: string;
  success?: boolean;
}

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function revalidateGlossaryViews(): void {
  revalidatePath("/glossary");
  revalidatePath("/studio/admin");
}

export async function updateGlossaryTermAction(
  _previousState: GlossaryEditState,
  formData: FormData,
): Promise<GlossaryEditState> {
  const { token } = await requireAdmin();
  const id = readField(formData, "id");
  const values = {
    term: readField(formData, "term").trim(),
    definition: readField(formData, "definition").trim(),
  };

  if (!id) {
    return { values, message: "No se pudo identificar el término a editar." };
  }

  try {
    await updateGlossaryTermRequest(token, id, values);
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

    if (apiError?.status === 404) {
      return {
        values,
        message: apiError.message ?? "El término ya no existe en el glosario.",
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
        message: "Tu sesión venció. Volvé a iniciar sesión para editar términos.",
      };
    }

    if (apiError?.status === 403) {
      return {
        values,
        message: "No tenés permisos para editar términos del glosario.",
      };
    }

    return {
      values,
      message: "No se pudo guardar el término. Intentá de nuevo en unos minutos.",
    };
  }

  revalidateGlossaryViews();

  return { success: true };
}

export async function deleteGlossaryTermAction(
  _previousState: GlossaryDeleteState,
  formData: FormData,
): Promise<GlossaryDeleteState> {
  const { token } = await requireAdmin();
  const id = readField(formData, "id");

  if (!id) {
    return { error: "No se pudo identificar el término a eliminar." };
  }

  try {
    await deleteGlossaryTermRequest(token, id);
  } catch (error) {
    const apiError = getApiError(error);

    if (apiError?.status === 404) {
      return { error: apiError.message ?? "El término ya no existe en el glosario." };
    }

    if (apiError?.status === 401) {
      return { error: "Tu sesión venció. Volvé a iniciar sesión para eliminar términos." };
    }

    if (apiError?.status === 403) {
      return { error: "No tenés permisos para eliminar términos del glosario." };
    }

    return { error: "No se pudo eliminar el término. Intentá de nuevo en unos minutos." };
  }

  revalidateGlossaryViews();

  return { success: true };
}
