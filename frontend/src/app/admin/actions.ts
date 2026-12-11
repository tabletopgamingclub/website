"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  applyPenaltyRequest,
  getApiError,
  isForbiddenError,
  isUnauthorizedError,
  revokePenaltyRequest,
} from "@/lib/backend";
import { requireAdmin } from "@/lib/guards";

export interface PenaltyActionState {
  error?: string;
  success?: boolean;
}

export async function applyPenaltyAction(
  _prevState: PenaltyActionState,
  formData: FormData,
): Promise<PenaltyActionState> {
  const { token } = await requireAdmin();

  const userId = String(formData.get("userId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  const durationDays = Number(formData.get("durationDays"));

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
    if (isForbiddenError(error)) redirect("/profile");

    const apiError = getApiError(error);
    return {
      error:
        apiError?.fieldErrors?.reason ??
        apiError?.fieldErrors?.durationDays ??
        apiError?.message ??
        "No se pudo aplicar la sanción.",
    };
  }

  revalidatePath("/admin");
  return { success: true };
}

export async function revokePenaltyAction(
  _prevState: PenaltyActionState,
  formData: FormData,
): Promise<PenaltyActionState> {
  const { token } = await requireAdmin();

  const userId = String(formData.get("userId") ?? "").trim();
  const penaltyId = String(formData.get("penaltyId") ?? "").trim();

  try {
    await revokePenaltyRequest(token, userId, penaltyId);
  } catch (error) {
    if (isUnauthorizedError(error)) redirect("/login");
    if (isForbiddenError(error)) redirect("/profile");

    const apiError = getApiError(error);
    return {
      error: apiError?.message ?? "No se pudo levantar la sanción.",
    };
  }

  revalidatePath("/admin");
  return { success: true };
}