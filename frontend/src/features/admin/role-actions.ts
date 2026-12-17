"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { updateUserRoleRequest } from "@/features/admin/api";
import { ADMIN_REDIRECTS, getApiMessage, handleActionError } from "@/lib/action-errors";
import { requireAdmin } from "@/lib/guards";
import { isUserRole } from "@/lib/roles";

export interface RoleChangeState {
  error?: string;
  success?: boolean;
}

const EXPECTED_ERROR_STATUSES = [400, 404, 409];

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

export async function changeUserRoleAction(
  _previousState: RoleChangeState,
  formData: FormData,
): Promise<RoleChangeState> {
  const { token, user } = await requireAdmin();
  const userId = readField(formData, "userId");
  const role = readField(formData, "role");

  if (!isUserRole(role)) {
    return { error: "Elegí un rol válido." };
  }

  try {
    await updateUserRoleRequest(token, userId, role);
  } catch (error) {
    const apiError = handleActionError(error, ADMIN_REDIRECTS);

    return {
      error:
        getApiMessage(apiError, EXPECTED_ERROR_STATUSES, "No se pudo cambiar el rol.") ??
        "No se pudo cambiar el rol. Intentá de nuevo en unos minutos.",
    };
  }

  if (userId === user.id && role !== "ADMIN") {
    redirect("/studio");
  }

  revalidatePath("/studio/admin");
  revalidatePath("/studio/admin/users");

  return { success: true };
}
