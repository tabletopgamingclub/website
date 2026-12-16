import { api } from "./api";
import type { UserRole } from "./roles";

export interface ActivePenalty {
  id: string;
  reason: string;
  startsAt: string;
  endsAt: string;
  appliedById: string;
}

export interface AuthenticatedUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  activePenalty?: ActivePenalty | null;
}

export interface UpdateProfileInput {
  name: string;
  username: string;
}

export async function getProfileRequest(token: string): Promise<AuthenticatedUser> {
  const response = await api.get<AuthenticatedUser>("/profile", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export async function updateProfileRequest(
  token: string,
  input: UpdateProfileInput,
): Promise<AuthenticatedUser> {
  const response = await api.patch<AuthenticatedUser>("/profile", input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}
