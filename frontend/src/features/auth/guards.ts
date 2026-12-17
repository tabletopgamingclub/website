import "server-only";

import { redirect } from "next/navigation";

import type { AuthenticatedUser } from "./api";
import { getCurrentUser, getSessionToken } from "./session";
import { isAdmin } from "@/lib/roles";
import { STUDIO_PATH } from "@/lib/user-paths";

export interface Session {
  token: string;
  user: AuthenticatedUser;
}

export async function requireSession(): Promise<Session> {
  const token = await getSessionToken();
  const user = await getCurrentUser();

  if (!token || !user) {
    redirect("/login");
  }

  return { token, user };
}

export async function requireAdmin(): Promise<Session> {
  const session = await requireSession();

  if (!isAdmin(session.user)) {
    redirect(STUDIO_PATH);
  }

  return session;
}
