import { Router } from "express";

import { adminRoute, memberRoute } from "../../lib/auth-route.js";
import { createRealtimeTicket, getPresence } from "./realtime.controller.js";

export const realtimeRouter = Router();

realtimeRouter.post("/tickets", ...memberRoute(createRealtimeTicket));
realtimeRouter.get("/presence", ...adminRoute(getPresence));
