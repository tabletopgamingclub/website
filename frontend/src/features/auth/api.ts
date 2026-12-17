import "server-only";

import { api } from "@/lib/api/client";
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

export interface RegisterInput {
  username: string;
  name: string;
  password: string;
  passwordConfirmation: string;
}

export async function registerRequest(input: RegisterInput): Promise<void> {
  await api.post("/auth/register", input);
}
