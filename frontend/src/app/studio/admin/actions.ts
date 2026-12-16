"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { applyPenaltyRequest, revokePenaltyRequest } from "@/lib/admin";
import { getApiError, isForbiddenError, isUnauthorizedError } from "@/lib/api-errors";
import { requireAdmin } from "@/lib/guards";

export interface PenaltyActionState {
  error?: string;
  success?: boolean;
}

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function applyPenaltyAction(
  _prevState: PenaltyActionState,
  formData: FormData,
): Promise<PenaltyActionState> {
  const { token } = await requireAdmin();

  const userId = getStringField(formData, "userId");
  const reason = getStringField(formData, "reason");
  const durationDays = Number(getStringField(formData, "durationDays"));

  if (!reason) {
    return { error: "El motivo de la sanción es obligatorio." };
  }

  if (!Number.isInteger(durationDays) || durationDays < 1) {
    return { error: "Indicá una duración válida en días." };
  }

  try {
    await applyPenaltyRequest(token, userId, { reason, durationDays });
  } catch (error) {
    if (isUnauthorizedError(error)) redirect("/login");
    if (isForbiddenError(error)) redirect("/studio");

    const apiError = getApiError(error);
    return {
      error:
        apiError?.fieldErrors?.reason ??
        apiError?.fieldErrors?.durationDays ??
        apiError?.message ??
        "No se pudo aplicar la sanción.",
    };
  }

  revalidatePath("/studio/admin");
  return { success: true };
}

export async function revokePenaltyAction(
  _prevState: PenaltyActionState,
  formData: FormData,
): Promise<PenaltyActionState> {
  const { token } = await requireAdmin();

  const userId = getStringField(formData, "userId");
  const penaltyId = getStringField(formData, "penaltyId");

  try {
    await revokePenaltyRequest(token, userId, penaltyId);
  } catch (error) {
    if (isUnauthorizedError(error)) redirect("/login");
    if (isForbiddenError(error)) redirect("/studio");

    const apiError = getApiError(error);
    return {
      error: apiError?.message ?? "No se pudo levantar la sanción.",
    };
  }

  revalidatePath("/studio/admin");
  return { success: true };
}
