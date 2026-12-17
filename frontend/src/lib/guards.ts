import "server-only";

import { redirect } from "next/navigation";

import type { AuthenticatedUser } from "@/features/auth/profile";
import { isAdmin } from "./roles";
import { getCurrentUser, getSessionToken } from "./session";
import { USER_PANEL_ENTRY_PATH } from "./user-paths";

export interface AdminSession {
  token: string;
  user: AuthenticatedUser;
}

export type UserSession = AdminSession;

export async function requireSession(): Promise<UserSession> {
  const token = await getSessionToken();
  const user = await getCurrentUser();

  if (!token || !user) {
    redirect("/login");
  }

  return { token, user };
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await requireSession();

  if (!isAdmin(session.user)) {
    redirect(USER_PANEL_ENTRY_PATH);
  }

  return session;
}
