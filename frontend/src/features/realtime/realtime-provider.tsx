"use client";

import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

import { createRealtimeTicketAction } from "./actions";
import { parseRealtimeMessage, type RealtimeMessages, type RealtimeMessageType } from "./messages";

type Listener = (message: RealtimeMessages[RealtimeMessageType]) => void;

interface RealtimeClient {
  subscribe(type: RealtimeMessageType, listener: Listener): () => void;
}

const RealtimeContext = createContext<RealtimeClient | null>(null);

const CLOSE_CODE_SESSION_CHANGED = 4001;
const MAX_RECONNECT_DELAY_MS = 30_000;

function getReconnectDelay(attempt: number): number {
  return Math.min(MAX_RECONNECT_DELAY_MS, 1000 * 2 ** attempt);
}

interface RealtimeProviderProps {
  isAuthenticated: boolean;
  children: ReactNode;
}

export function RealtimeProvider({ isAuthenticated, children }: RealtimeProviderProps) {
  const listenersRef = useRef(new Map<RealtimeMessageType, Set<Listener>>());

  useEffect(() => {
    const endpoint = process.env.NEXT_PUBLIC_WS_URL;

    if (!endpoint) {
      return;
    }

    const realtimeUrl: string = endpoint;

    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let stopped = false;

    function scheduleReconnect(delay: number): void {
      reconnectTimer = setTimeout(() => {
        void connect();
      }, delay);
    }

    async function connect(): Promise<void> {
      const ticket = isAuthenticated ? await createRealtimeTicketAction() : null;

      if (stopped) {
        return;
      }

      const url = new URL(realtimeUrl);

      if (ticket) {
        url.searchParams.set("ticket", ticket);
      }

      const current = new WebSocket(url);
      socket = current;

      current.addEventListener("open", () => {
        attempt = 0;
      });

      current.addEventListener("message", (event) => {
        const message = parseRealtimeMessage(event.data);

        if (!message) {
          return;
        }

        for (const listener of listenersRef.current.get(message.type) ?? []) {
          listener(message);
        }
      });

      current.addEventListener("close", (event) => {
        if (stopped || socket !== current) {
          return;
        }

        const delay = event.code === CLOSE_CODE_SESSION_CHANGED ? 0 : getReconnectDelay(attempt);

        attempt += 1;
        scheduleReconnect(delay);
      });
    }

    void connect();

    return () => {
      stopped = true;
      clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, [isAuthenticated]);

  const client = useMemo<RealtimeClient>(
    () => ({
      subscribe(type, listener) {
        const listeners = listenersRef.current;
        const forType = listeners.get(type) ?? new Set<Listener>();

        forType.add(listener);
        listeners.set(type, forType);

        return () => {
          forType.delete(listener);
        };
      },
    }),
    [],
  );

  return <RealtimeContext value={client}>{children}</RealtimeContext>;
}

export function useRealtime<Type extends RealtimeMessageType>(
  type: Type,
  handler: (message: RealtimeMessages[Type]) => void,
): void {
  const client = useContext(RealtimeContext);
  const onMessage = useEffectEvent((message: RealtimeMessages[Type]) => handler(message));

  useEffect(() => {
    if (!client) {
      return;
    }

    return client.subscribe(type, (message) => {
      onMessage(message as RealtimeMessages[Type]);
    });
  }, [client, type]);
}
