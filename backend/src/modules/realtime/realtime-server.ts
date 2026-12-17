import type { IncomingMessage, Server } from "node:http";
import type { Duplex } from "node:stream";

import { WebSocketServer } from "ws";

import type { RealtimeHub } from "./realtime-hub.js";
import type { RealtimeTicketStore } from "./realtime-ticket.store.js";

export const REALTIME_PATH = "/ws";

const HEARTBEAT_INTERVAL_MS = 30_000;
const MAX_PAYLOAD_BYTES = 1024;

const STATUS_TEXT = {
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
} as const;

interface RealtimeServerDependencies {
  hub: Pick<RealtimeHub, "add" | "checkHeartbeats" | "closeAll">;
  tickets: Pick<RealtimeTicketStore, "consume">;
  allowedOrigins: readonly string[];
}

export interface RealtimeServer {
  close(): Promise<void>;
}

function rejectUpgrade(socket: Duplex, status: keyof typeof STATUS_TEXT): void {
  socket.end(
    `HTTP/1.1 ${status} ${STATUS_TEXT[status]}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`,
  );
}

export function attachRealtimeServer(
  server: Server,
  { hub, tickets, allowedOrigins }: RealtimeServerDependencies,
): RealtimeServer {
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_PAYLOAD_BYTES });

  function handleUpgrade(request: IncomingMessage, socket: Duplex, head: Buffer): void {
    const url = new URL(request.url ?? "/", "http://localhost");

    if (url.pathname !== REALTIME_PATH) {
      rejectUpgrade(socket, 404);
      return;
    }

    const origin = request.headers.origin;

    if (origin && !allowedOrigins.includes(origin)) {
      rejectUpgrade(socket, 403);
      return;
    }

    const ticket = url.searchParams.get("ticket");
    const user = ticket ? tickets.consume(ticket) : null;

    if (ticket && !user) {
      rejectUpgrade(socket, 401);
      return;
    }

    wss.handleUpgrade(request, socket, head, (webSocket) => {
      hub.add(webSocket, user);
    });
  }

  server.on("upgrade", handleUpgrade);

  const heartbeat = setInterval(() => hub.checkHeartbeats(), HEARTBEAT_INTERVAL_MS);

  heartbeat.unref();

  return {
    close() {
      clearInterval(heartbeat);
      server.off("upgrade", handleUpgrade);
      hub.closeAll();

      return new Promise((resolve) => {
        wss.close(() => resolve());
      });
    },
  };
}
