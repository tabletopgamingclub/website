import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import { getProfileRequest, type AuthenticatedUser } from "@/features/auth/profile";

export const SESSION_COOKIE = "tgc_session";

export async function setSession(token: string, expiresIn: number): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: expiresIn,
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.delete(SESSION_COOKIE);
}

export const getSessionToken = cache(async (): Promise<string | undefined> => {
  const cookieStore = await cookies();

  return cookieStore.get(SESSION_COOKIE)?.value;
});

export const getCurrentUser = cache(async (): Promise<AuthenticatedUser | null> => {
  const token = await getSessionToken();

  if (!token) {
    return null;
  }

  try {
    return await getProfileRequest(token);
  } catch {
    return null;
  }
});
