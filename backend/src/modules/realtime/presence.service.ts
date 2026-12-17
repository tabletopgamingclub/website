import { logger } from "../../lib/logger.js";
import type { UserRepository } from "../users/user.repository.js";
import type { OnlineUser, PresenceSnapshot } from "./presence.js";
import type { RealtimeHub } from "./realtime-hub.js";

export const PRESENCE_GRACE_MS = 5_000;

interface PresenceOptions {
  graceMs?: number;
}

export function createPresenceService(
  hub: Pick<RealtimeHub, "broadcast" | "isUserConnected" | "onUserChange">,
  users: Pick<UserRepository, "findById">,
  { graceMs = PRESENCE_GRACE_MS }: PresenceOptions = {},
) {
  const online = new Map<string, OnlineUser>();
  const pendingDisconnects = new Map<string, NodeJS.Timeout>();

  function snapshot(): PresenceSnapshot {
    const list = [...online.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));

    return { count: list.length, users: list };
  }

  function publish(): void {
    const { count, users: list } = snapshot();

    hub.broadcast({ type: "presence", count }, "members");
    hub.broadcast({ type: "presence:users", users: list }, "admins");
  }

  function cancelPendingDisconnect(userId: string): void {
    const timer = pendingDisconnects.get(userId);

    if (timer) {
      clearTimeout(timer);
      pendingDisconnects.delete(userId);
    }
  }

  async function markOnline(userId: string): Promise<void> {
    cancelPendingDisconnect(userId);

    if (!online.has(userId)) {
      const user = await users.findById(userId);

      if (!user || !hub.isUserConnected(userId)) {
        return;
      }

      online.set(userId, { id: user.id, name: user.name, username: user.username });
    }

    publish();
  }

  function scheduleOffline(userId: string): void {
    cancelPendingDisconnect(userId);

    const timer = setTimeout(() => {
      pendingDisconnects.delete(userId);

      if (hub.isUserConnected(userId) || !online.delete(userId)) {
        return;
      }

      publish();
    }, graceMs);

    timer.unref();
    pendingDisconnects.set(userId, timer);
  }

  const unsubscribe = hub.onUserChange({
    connected(user) {
      markOnline(user.userId).catch((error: unknown) => {
        logger.error({ err: error }, "No se pudo registrar la presencia de un usuario");
      });
    },
    disconnected(userId) {
      scheduleOffline(userId);
    },
  });

  return {
    getSnapshot: snapshot,

    stop(): void {
      unsubscribe();

      for (const timer of pendingDisconnects.values()) {
        clearTimeout(timer);
      }

      pendingDisconnects.clear();
    },
  };
}
