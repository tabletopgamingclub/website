"use server";

import { getSessionToken } from "@/features/auth/session";

import { createRealtimeTicketRequest } from "./api";

export async function createRealtimeTicketAction(): Promise<string | null> {
  const token = await getSessionToken();

  if (!token) {
    return null;
  }

  try {
    const { ticket } = await createRealtimeTicketRequest(token);

    return ticket;
  } catch {
    return null;
  }
}
