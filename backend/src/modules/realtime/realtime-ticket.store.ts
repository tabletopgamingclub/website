import { randomBytes } from "node:crypto";

import type { AuthUser } from "../../lib/auth-user.js";

export const REALTIME_TICKET_TTL_SECONDS = 30;

const TICKET_BYTES = 32;

interface StoredTicket {
  user: AuthUser;
  expiresAt: number;
}

export interface RealtimeTicket {
  ticket: string;
  expiresIn: number;
}

export class RealtimeTicketStore {
  private readonly tickets = new Map<string, StoredTicket>();

  constructor(private readonly now: () => number = Date.now) {}

  issue(user: AuthUser): RealtimeTicket {
    this.removeExpired();

    const ticket = randomBytes(TICKET_BYTES).toString("base64url");

    this.tickets.set(ticket, {
      user: { userId: user.userId, role: user.role },
      expiresAt: this.now() + REALTIME_TICKET_TTL_SECONDS * 1000,
    });

    return { ticket, expiresIn: REALTIME_TICKET_TTL_SECONDS };
  }

  consume(ticket: string): AuthUser | null {
    const stored = this.tickets.get(ticket);

    this.tickets.delete(ticket);

    if (!stored || stored.expiresAt <= this.now()) {
      return null;
    }

    return stored.user;
  }

  private removeExpired(): void {
    const now = this.now();

    for (const [ticket, stored] of this.tickets) {
      if (stored.expiresAt <= now) {
        this.tickets.delete(ticket);
      }
    }
  }
}
