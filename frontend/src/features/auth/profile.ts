import "server-only";

import { api, authHeaders } from "@/lib/api/client";
import type { UserRole } from "@/lib/roles";
import type { ActivePenalty } from "@/lib/types";

export interface AuthenticatedUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  activePenalty?: ActivePenalty | null;
}

export interface UpdateProfileInput {
  name?: string;
  username?: string;
}

export async function getProfileRequest(token: string): Promise<AuthenticatedUser> {
  const response = await api.get<AuthenticatedUser>("/profile", {
    ...authHeaders(token),
  });

  return response.data;
}

export async function updateProfileRequest(
  token: string,
  input: UpdateProfileInput,
): Promise<AuthenticatedUser> {
  const response = await api.patch<AuthenticatedUser>("/profile", input, {
    ...authHeaders(token),
  });

  return response.data;
}
