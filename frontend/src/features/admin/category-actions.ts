"use server";

import { revalidatePath } from "next/cache";

import {
  ADMIN_REDIRECTS,
  getApiMessage,
  handleActionError,
  pickFieldErrors,
} from "@/lib/action-errors";
import {
  createGlossaryCategoryRequest,
  deleteGlossaryCategoryRequest,
  renameGlossaryCategoryRequest,
} from "@/features/glossary/categories-api";
import { requireAdmin } from "@/lib/guards";

export interface CategoryFormState {
  error?: string;
  name?: string;
  success?: boolean;
}

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function revalidateCategoryViews(): void {
  revalidatePath("/glossary");
  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/glossary");
  revalidatePath("/studio/admin/glossary-categories");
}

function toErrorState(error: unknown, name: string, fallback: string): CategoryFormState {
  const apiError = handleActionError(error, ADMIN_REDIRECTS);

  return {
    name,
    error:
      pickFieldErrors(apiError, ["name"])?.name ??
      (apiError?.status === 409 ? apiError.fieldErrors?.name : undefined) ??
      getApiMessage(apiError, [400, 404, 409], fallback) ??
      `${fallback} Intentá de nuevo en unos minutos.`,
  };
}

export async function createGlossaryCategoryAction(
  _previousState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const { token } = await requireAdmin();
  const name = readField(formData, "name").trim();

  try {
    await createGlossaryCategoryRequest(token, name);
  } catch (error) {
    return toErrorState(error, name, "No se pudo crear la categoría.");
  }

  revalidateCategoryViews();

  return { success: true };
}

export async function renameGlossaryCategoryAction(
  _previousState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const { token } = await requireAdmin();
  const id = readField(formData, "id");
  const name = readField(formData, "name").trim();

  try {
    await renameGlossaryCategoryRequest(token, id, name);
  } catch (error) {
    return toErrorState(error, name, "No se pudo renombrar la categoría.");
  }

  revalidateCategoryViews();

  return { success: true };
}

export async function deleteGlossaryCategoryAction(
  _previousState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const { token } = await requireAdmin();
  const id = readField(formData, "id");

  try {
    await deleteGlossaryCategoryRequest(token, id);
  } catch (error) {
    return toErrorState(error, "", "No se pudo eliminar la categoría.");
  }

  revalidateCategoryViews();

  return { success: true };
}
