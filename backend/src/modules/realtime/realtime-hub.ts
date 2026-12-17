import { WebSocket } from "ws";

import type { AuthUser } from "../../lib/auth-user.js";
import { logger } from "../../lib/logger.js";
import { ROLES } from "../../lib/roles.js";
import type { RealtimeAudience, RealtimeMessage } from "./realtime-message.js";

const CLOSE_CODE_SESSION_CHANGED = 4001;
const CLOSE_CODE_GOING_AWAY = 1001;

interface Connection {
  user: AuthUser | null;
  isAlive: boolean;
}

function belongsTo(connection: Connection, audience: RealtimeAudience): boolean {
  if (audience === "everyone") {
    return true;
  }

  if (!connection.user) {
    return false;
  }

  return audience === "members" || connection.user.role === ROLES.admin;
}

function send(socket: WebSocket, data: string): void {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(data);
  }
}

export function createRealtimeHub() {
  const connections = new Map<WebSocket, Connection>();

  return {
    add(socket: WebSocket, user: AuthUser | null): void {
      connections.set(socket, { user, isAlive: true });

      socket.on("pong", () => {
        const connection = connections.get(socket);

        if (connection) {
          connection.isAlive = true;
        }
      });

      socket.on("close", () => {
        connections.delete(socket);
      });

      socket.on("error", (error) => {
        logger.warn({ err: error }, "Error en una conexión de tiempo real");
      });

      send(socket, JSON.stringify({ type: "ready", authenticated: user !== null }));
    },

    broadcast(message: RealtimeMessage, audience: RealtimeAudience = "everyone"): void {
      const data = JSON.stringify(message);

      for (const [socket, connection] of connections) {
        if (belongsTo(connection, audience)) {
          send(socket, data);
        }
      }
    },

    disconnectUser(userId: string): void {
      for (const [socket, connection] of connections) {
        if (connection.user?.userId === userId) {
          socket.close(CLOSE_CODE_SESSION_CHANGED, "La sesión cambió");
        }
      }
    },

    checkHeartbeats(): void {
      for (const [socket, connection] of connections) {
        if (!connection.isAlive) {
          connections.delete(socket);
          socket.terminate();
          continue;
        }

        connection.isAlive = false;
        socket.ping();
      }
    },

    closeAll(): void {
      for (const socket of connections.keys()) {
        socket.close(CLOSE_CODE_GOING_AWAY, "El servidor se está cerrando");
      }
    },

    get connectionCount(): number {
      return connections.size;
    },
  };
}

export type RealtimeHub = ReturnType<typeof createRealtimeHub>;
