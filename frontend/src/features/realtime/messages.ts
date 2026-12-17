export interface OnlineUserMessage {
  id: string;
  name: string;
  username: string;
}

export interface RealtimeMessages {
  ready: { type: "ready"; authenticated: boolean };
  presence: { type: "presence"; count: number };
  "presence:users": { type: "presence:users"; users: OnlineUserMessage[] };
  attendance: { type: "attendance"; eventId: string; count: number };
}

export type RealtimeMessageType = keyof RealtimeMessages;

export const REALTIME_MESSAGE_TYPES: readonly RealtimeMessageType[] = [
  "ready",
  "presence",
  "presence:users",
  "attendance",
];

export function parseRealtimeMessage(data: unknown): RealtimeMessages[RealtimeMessageType] | null {
  if (typeof data !== "string") {
    return null;
  }

  try {
    const message: unknown = JSON.parse(data);

    if (
      typeof message === "object" &&
      message !== null &&
      "type" in message &&
      REALTIME_MESSAGE_TYPES.includes(message.type as RealtimeMessageType)
    ) {
      return message as RealtimeMessages[RealtimeMessageType];
    }
  } catch {
    return null;
  }

  return null;
}
