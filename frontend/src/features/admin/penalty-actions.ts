"use server";

import { revalidatePath } from "next/cache";

import { applyPenaltyRequest, revokePenaltyRequest } from "@/features/admin/api";
import { ADMIN_REDIRECTS, handleActionError } from "@/lib/action-errors";
import { requireAdmin } from "@/features/auth/guards";
import { readField } from "@/lib/form-data";

export interface PenaltyActionState {
  error?: string;
  success?: boolean;
}

export async function applyPenaltyAction(
  _prevState: PenaltyActionState,
  formData: FormData,
): Promise<PenaltyActionState> {
  const { token } = await requireAdmin();

  const userId = readField(formData, "userId").trim();
  const reason = readField(formData, "reason").trim();
  const durationDays = Number(readField(formData, "durationDays").trim());

  if (!reason) {
    return { error: "El motivo de la sanción es obligatorio." };
  }

  if (!Number.isInteger(durationDays) || durationDays < 1) {
    return { error: "Indicá una duración válida en días." };
  }

  try {
    await applyPenaltyRequest(token, userId, { reason, durationDays });
  } catch (error) {
    const apiError = handleActionError(error, ADMIN_REDIRECTS);

    return {
      error:
        apiError?.fieldErrors?.reason ??
        apiError?.fieldErrors?.durationDays ??
        apiError?.message ??
        "No se pudo aplicar la sanción.",
    };
  }

  revalidatePath("/studio");
  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/users");
  return { success: true };
}

export async function revokePenaltyAction(
  _prevState: PenaltyActionState,
  formData: FormData,
): Promise<PenaltyActionState> {
  const { token } = await requireAdmin();

  const userId = readField(formData, "userId").trim();
  const penaltyId = readField(formData, "penaltyId").trim();

  try {
    await revokePenaltyRequest(token, userId, penaltyId);
  } catch (error) {
    const apiError = handleActionError(error, ADMIN_REDIRECTS);

    return {
      error: apiError?.message ?? "No se pudo levantar la sanción.",
    };
  }

  revalidatePath("/studio");
  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/users");
  return { success: true };
}
