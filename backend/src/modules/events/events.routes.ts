import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireAuth, requireRole } from "../../container.js";
import { deleteEvent, getEvent, getEvents, postEvent, updateEvent } from "./events.controller.js";

export const eventsRouter = Router();

eventsRouter.get("/", getEvents);
eventsRouter.get("/:id", getEvent);

eventsRouter.use(requireAuth, requireRole(ROLES.admin));
eventsRouter.post("/", postEvent);
eventsRouter.patch("/:id", updateEvent);
eventsRouter.delete("/:id", deleteEvent);
