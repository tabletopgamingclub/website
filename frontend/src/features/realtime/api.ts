import "server-only";

import { api, authHeaders } from "@/lib/api/client";

export interface RealtimeTicket {
  ticket: string;
  expiresIn: number;
}

export interface OnlineUser {
  id: string;
  name: string;
  username: string;
}

export interface PresenceSnapshot {
  count: number;
  users: OnlineUser[];
}

export async function createRealtimeTicketRequest(token: string): Promise<RealtimeTicket> {
  const response = await api.post<RealtimeTicket>("/realtime/tickets", {}, authHeaders(token));

  return response.data;
}

export async function getPresenceRequest(token: string): Promise<PresenceSnapshot> {
  const response = await api.get<PresenceSnapshot>("/realtime/presence", authHeaders(token));

  return response.data;
}
