import { Router } from "express";

import { memberRoute } from "../../lib/auth-route.js";
import { createRealtimeTicket } from "./realtime.controller.js";

export const realtimeRouter = Router();

realtimeRouter.post("/tickets", ...memberRoute(createRealtimeTicket));
