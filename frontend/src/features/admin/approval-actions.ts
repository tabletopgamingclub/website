"use server";

import { revalidatePath } from "next/cache";

import { updateUserStatusRequest } from "@/features/admin/api";
import { ADMIN_REDIRECTS, getApiMessage, handleActionError } from "@/lib/action-errors";
import { requireAdmin } from "@/features/auth/guards";
import { readField } from "@/lib/form-data";
import { isApprovalStatus } from "@/lib/types";

export interface ApprovalState {
  error?: string;
}

const EXPECTED_ERROR_STATUSES = [400, 404, 409];

export async function changeUserApprovalAction(
  _previousState: ApprovalState,
  formData: FormData,
): Promise<ApprovalState> {
  const { token } = await requireAdmin();
  const userId = readField(formData, "userId");
  const status = readField(formData, "status");

  if (!isApprovalStatus(status)) {
    return { error: "Elegí si querés aprobar o rechazar la solicitud." };
  }

  try {
    await updateUserStatusRequest(token, userId, status);
  } catch (error) {
    const apiError = handleActionError(error, ADMIN_REDIRECTS);

    return {
      error:
        getApiMessage(apiError, EXPECTED_ERROR_STATUSES, "No se pudo actualizar la solicitud.") ??
        "No se pudo actualizar la solicitud. Intentá de nuevo en unos minutos.",
    };
  }

  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/users");

  return {};
}
