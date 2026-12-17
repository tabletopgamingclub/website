"use server";

import { revalidatePath } from "next/cache";

import {
  ADMIN_REDIRECTS,
  getApiMessage,
  getStatusMessage,
  handleActionError,
  pickFieldErrors,
} from "@/lib/action-errors";
import { requireAdmin } from "@/lib/guards";
import {
  createGlossaryTermRequest,
  deleteGlossaryTermRequest,
  reviewGlossaryProposalRequest,
  updateGlossaryTermRequest,
  type GlossaryProposalDecision,
} from "@/features/glossary/api";

export interface GlossaryTermFormState {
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

export interface GlossaryDeleteState {
  error?: string;
  success?: boolean;
}

export interface ProposalReviewState {
  error?: string;
}

const PROPOSAL_DECISIONS: readonly GlossaryProposalDecision[] = ["APPROVED", "REJECTED"];
const GLOSSARY_FIELDS = ["term", "definition", "externalUrl", "categoryId"] as const;
const INVALID_TERM_MESSAGE = "El término no es válido.";
const TERM_NOT_FOUND_MESSAGE = "El término ya no existe en el glosario.";

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function revalidateGlossaryViews(): void {
  revalidatePath("/glossary");
  revalidatePath("/studio");
  revalidatePath("/studio/glossary/proposals");
  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/glossary");
  revalidatePath("/studio/admin/glossary-categories");
}

function readValues(formData: FormData): NonNullable<GlossaryTermFormState["values"]> {
  return {
    term: readField(formData, "term").trim(),
    definition: readField(formData, "definition").trim(),
    externalUrl: readField(formData, "externalUrl").trim(),
    categoryId: readField(formData, "categoryId"),
  };
}

function toFormError(
  error: unknown,
  values: NonNullable<GlossaryTermFormState["values"]>,
): GlossaryTermFormState {
  const apiError = handleActionError(error);
  const errors = pickFieldErrors(apiError, GLOSSARY_FIELDS);

  if (errors) {
    return { values, errors };
  }

  if (apiError?.status === 409) {
    return {
      values,
      errors: {
        term:
          apiError.fieldErrors?.term ?? apiError.message ?? "Ese término ya existe en el glosario.",
      },
    };
  }

  return {
    values,
    message:
      getApiMessage(apiError, [400], INVALID_TERM_MESSAGE) ??
      getApiMessage(apiError, [404], TERM_NOT_FOUND_MESSAGE) ??
      getStatusMessage(apiError, {
        401: "Tu sesión venció. Volvé a iniciar sesión para guardar términos.",
        403: "No tenés permisos para modificar términos del glosario.",
      }) ??
      "No se pudo guardar el término. Intentá de nuevo en unos minutos.",
  };
}

export async function createGlossaryTermAction(
  _previousState: GlossaryTermFormState,
  formData: FormData,
): Promise<GlossaryTermFormState> {
  const { token } = await requireAdmin();
  const values = readValues(formData);

  try {
    await createGlossaryTermRequest(token, values);
  } catch (error) {
    return toFormError(error, values);
  }

  revalidateGlossaryViews();

  return { success: true };
}

export async function updateGlossaryTermAction(
  _previousState: GlossaryTermFormState,
  formData: FormData,
): Promise<GlossaryTermFormState> {
  const { token } = await requireAdmin();
  const id = readField(formData, "id");
  const values = readValues(formData);

  if (!id) {
    return { values, message: "No se pudo identificar el término a editar." };
  }

  try {
    await updateGlossaryTermRequest(token, id, values);
  } catch (error) {
    return toFormError(error, values);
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
    const apiError = handleActionError(error);

    return {
      error:
        getApiMessage(apiError, [404], TERM_NOT_FOUND_MESSAGE) ??
        getStatusMessage(apiError, {
          401: "Tu sesión venció. Volvé a iniciar sesión para eliminar términos.",
          403: "No tenés permisos para eliminar términos del glosario.",
        }) ??
        "No se pudo eliminar el término. Intentá de nuevo en unos minutos.",
    };
  }

  revalidateGlossaryViews();

  return { success: true };
}

export async function reviewGlossaryProposalAction(
  _previousState: ProposalReviewState,
  formData: FormData,
): Promise<ProposalReviewState> {
  const { token } = await requireAdmin();
  const id = readField(formData, "id");
  const status = readField(formData, "status");

  if (!id || !PROPOSAL_DECISIONS.includes(status as GlossaryProposalDecision)) {
    return { error: "Elegí si querés aprobar o rechazar la propuesta." };
  }

  try {
    await reviewGlossaryProposalRequest(token, id, status as GlossaryProposalDecision);
  } catch (error) {
    const apiError = handleActionError(error, ADMIN_REDIRECTS);

    return {
      error:
        getApiMessage(apiError, [400, 404, 409], "No se pudo revisar la propuesta.") ??
        "No se pudo revisar la propuesta. Intentá de nuevo en unos minutos.",
    };
  }

  revalidateGlossaryViews();

  return {};
}
