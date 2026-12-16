import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireRole } from "../../container.js";
import { requireAuth } from "../../middlewares/require-auth.js";
import { getEvent, getEvents, postEvent } from "./events.controller.js";

export const eventsRouter = Router();

eventsRouter.get("/", getEvents);
eventsRouter.get("/:id", getEvent);

eventsRouter.use(requireAuth, requireRole(ROLES.admin));
eventsRouter.post("/", postEvent);
