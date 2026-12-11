import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireAuth } from "../../middlewares/require-auth.js";
import { requireRole } from "../../middlewares/require-role.js";
import { getEvents, postEvent } from "./events.controller.js";

export const eventsRouter = Router();

eventsRouter.use(requireAuth, requireRole(ROLES.admin));

eventsRouter.get("/", getEvents);
eventsRouter.post("/", postEvent);
