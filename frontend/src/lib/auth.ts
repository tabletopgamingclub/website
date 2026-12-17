import "server-only";

import { api } from "./api";
import type { AuthenticatedUser } from "./profile";

export interface LoginResponse {
  token: string;
  expiresIn: number;
  user: AuthenticatedUser;
}

export async function loginRequest(username: string, password: string): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>("/auth/login", { username, password });

  return response.data;
}

export interface LoginFormState {
  errors?: {
    username?: string;
    password?: string;
  };
  message?: string;
}
