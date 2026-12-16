import { redirect } from "next/navigation";

import type { AuthenticatedUser } from "./profile";
import { isAdmin } from "./roles";
import { getCurrentUser, getSessionToken } from "./session";
import { getUserPanelPath, USER_PANEL_ENTRY_PATH } from "./user-paths";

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
  const token = await getSessionToken();
  const user = await getCurrentUser();

  if (!token || !user) {
    redirect("/login");
  }

  if (!isAdmin(user)) {
    redirect(USER_PANEL_ENTRY_PATH);
  }

  return { token, user };
}

export async function requireOwnPanel(username: string): Promise<UserSession> {
  const session = await requireSession();

  if (username !== session.user.username) {
    redirect(getUserPanelPath(session.user.username));
  }

  return session;
}
