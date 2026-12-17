import type { AuthedHandler } from "../../lib/auth-route.js";
import { presenceService, realtimeTickets } from "../../container.js";

export const createRealtimeTicket: AuthedHandler = (req, res) => {
  res.status(201).json(realtimeTickets.issue(req.user));
};

export const getPresence: AuthedHandler = (_req, res) => {
  res.status(200).json(presenceService.getSnapshot());
};
