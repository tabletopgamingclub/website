import "server-only";

import { api, authHeaders } from "@/lib/api/client";
import type { PaginatedResponse, PaginationMeta, PaginationParams } from "@/lib/pagination";
import type { AuthenticatedUser } from "@/features/auth/profile";
import type { ActivePenalty } from "@/lib/types";
import type { UserRole } from "@/lib/roles";
import type { ApprovalStatus, UserStatus } from "@/lib/user-status";

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  activePenalty?: ActivePenalty | null;
}

export interface ApplyPenaltyInput {
  reason: string;
  durationDays: number;
}

export interface AdminUsersParams extends PaginationParams {
  status?: UserStatus;
}

export async function getAdminUsersRequest(
  token: string,
  params: AdminUsersParams = {},
): Promise<PaginatedResponse<AdminUser>> {
  const response = await api.get<{ users: AdminUser[]; pagination: PaginationMeta }>("/users", {
    ...authHeaders(token),
    params,
  });

  return { items: response.data.users, pagination: response.data.pagination };
}

export async function updateUserRoleRequest(
  token: string,
  userId: string,
  role: UserRole,
): Promise<AuthenticatedUser> {
  const response = await api.patch<AuthenticatedUser>(
    `/users/${encodeURIComponent(userId)}/role`,
    { role },
    authHeaders(token),
  );

  return response.data;
}

export async function updateUserStatusRequest(
  token: string,
  userId: string,
  status: ApprovalStatus,
): Promise<void> {
  await api.patch(`/users/${encodeURIComponent(userId)}/status`, { status }, authHeaders(token));
}

export async function applyPenaltyRequest(
  token: string,
  userId: string,
  input: ApplyPenaltyInput,
): Promise<ActivePenalty> {
  const response = await api.post<ActivePenalty>(`/users/${userId}/penalties`, input, {
    ...authHeaders(token),
  });

  return response.data;
}

export async function revokePenaltyRequest(
  token: string,
  userId: string,
  penaltyId: string,
): Promise<void> {
  await api.delete(`/users/${userId}/penalties/${penaltyId}`, {
    ...authHeaders(token),
  });
}
