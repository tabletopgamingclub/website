"use server";

import { revalidatePath } from "next/cache";

import {
  getApiMessage,
  getStatusMessage,
  handleActionError,
  pickFieldErrors,
  SESSION_REDIRECTS,
} from "@/lib/action-errors";
import { proposeGlossaryTermRequest } from "@/features/glossary/api";
import { requireSession } from "@/lib/guards";

export interface ProposalFormState {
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

export async function proposeGlossaryTermAction(
  _previousState: ProposalFormState,
  formData: FormData,
): Promise<ProposalFormState> {
  const { token } = await requireSession();
  const values = {
    term: readField(formData, "term").trim(),
    definition: readField(formData, "definition").trim(),
    externalUrl: readField(formData, "externalUrl").trim(),
    categoryId: readField(formData, "categoryId"),
  };

  try {
    await proposeGlossaryTermRequest(token, values);
  } catch (error) {
    const apiError = handleActionError(error, SESSION_REDIRECTS);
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
            "Ese término ya existe o ya fue propuesto.",
        },
      };
    }

    return {
      values,
      message:
        getApiMessage(apiError, [400], "El término no es válido.") ??
        getStatusMessage(apiError, {
          403: "Tu cuenta no puede proponer términos en este momento.",
        }) ??
        "No se pudo enviar la propuesta. Intentá de nuevo en unos minutos.",
    };
  }

  revalidatePath("/studio/glossary/proposals");
  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/glossary");

  return { success: true };
}
