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

export interface LoginResponse {
  token: string;
  expiresIn: number;
  user: AuthenticatedUser;
}

export interface RegisterInput {
  username: string;
  name: string;
  password: string;
  passwordConfirmation: string;
}

export async function loginRequest(username: string, password: string): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>("/auth/login", { username, password });

  return response.data;
}

export async function registerRequest(input: RegisterInput): Promise<void> {
  await api.post("/auth/register", input);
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
