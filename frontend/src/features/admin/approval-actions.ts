"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { updateUserStatusRequest } from "@/features/admin/api";
import { getApiError } from "@/lib/api/errors";
import { requireAdmin } from "@/lib/guards";
import { isApprovalStatus } from "@/lib/user-status";

export interface ApprovalState {
  error?: string;
}

const EXPECTED_ERROR_STATUSES = new Set([400, 404, 409]);

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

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
    const apiError = getApiError(error);

    if (apiError?.status === 401) {
      redirect("/login");
    }

    if (apiError?.status === 403) {
      redirect("/studio");
    }

    if (apiError && EXPECTED_ERROR_STATUSES.has(apiError.status)) {
      return { error: apiError.message ?? "No se pudo actualizar la solicitud." };
    }

    return { error: "No se pudo actualizar la solicitud. Intentá de nuevo en unos minutos." };
  }

  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/users");

  return {};
}
