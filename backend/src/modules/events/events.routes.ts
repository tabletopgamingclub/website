import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireRole } from "../../container.js";
import { requireAuth } from "../../middlewares/require-auth.js";
import { getEvents, postEvent } from "./events.controller.js";

export const eventsRouter = Router();

eventsRouter.get("/", getEvents);
eventsRouter.post("/", requireAuth, requireRole(ROLES.admin), postEvent);
