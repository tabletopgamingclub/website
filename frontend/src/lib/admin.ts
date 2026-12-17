import "server-only";

import { api } from "./api";
import type { PaginatedResponse, PaginationMeta, PaginationParams } from "./pagination";
import type { AuthenticatedUser } from "./profile";
import type { ActivePenalty } from "./types";
import type { UserRole } from "./roles";
import type { ApprovalStatus, UserStatus } from "./user-status";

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
  const response = await api.get<{ users: AdminUser[]; pagination: PaginationMeta }>(
    "/admin/users",
    {
      headers: { Authorization: `Bearer ${token}` },
      params,
    },
  );

  return { items: response.data.users, pagination: response.data.pagination };
}

export async function updateUserRoleRequest(
  token: string,
  userId: string,
  role: UserRole,
): Promise<AuthenticatedUser> {
  const response = await api.patch<AuthenticatedUser>(
    `/admin/users/${encodeURIComponent(userId)}/role`,
    { role },
    { headers: { Authorization: `Bearer ${token}` } },
  );

  return response.data;
}

export async function updateUserApprovalRequest(
  token: string,
  userId: string,
  status: ApprovalStatus,
): Promise<void> {
  await api.patch(
    `/admin/users/${encodeURIComponent(userId)}/approval`,
    { status },
    { headers: { Authorization: `Bearer ${token}` } },
  );
}

export async function applyPenaltyRequest(
  token: string,
  userId: string,
  input: ApplyPenaltyInput,
): Promise<ActivePenalty> {
  const response = await api.post<{ penalty: ActivePenalty }>(
    `/admin/users/${userId}/penalties`,
    input,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  return response.data.penalty;
}

export async function revokePenaltyRequest(
  token: string,
  userId: string,
  penaltyId: string,
): Promise<void> {
  await api.delete(`/admin/users/${userId}/penalties/${penaltyId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
