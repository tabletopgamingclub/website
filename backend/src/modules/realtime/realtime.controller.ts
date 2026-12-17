import type { AuthedHandler } from "../../lib/auth-route.js";
import { realtimeTickets } from "../../container.js";

export const createRealtimeTicket: AuthedHandler = (req, res) => {
  res.status(201).json(realtimeTickets.issue(req.user));
};
