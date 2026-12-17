import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireAuth, requireRole } from "../../container.js";
import {
  attendEvent,
  deleteEvent,
  getEvent,
  getEventAttendance,
  getEventAttendees,
  getEvents,
  leaveEvent,
  postEvent,
  updateEvent,
} from "./events.controller.js";

export const eventsRouter = Router();

eventsRouter.get("/", getEvents);
eventsRouter.get("/:id", getEvent);
eventsRouter.get("/:id/attendance", requireAuth, getEventAttendance);
eventsRouter.post("/:id/attendance", requireAuth, attendEvent);
eventsRouter.delete("/:id/attendance", requireAuth, leaveEvent);

eventsRouter.use(requireAuth, requireRole(ROLES.admin));
eventsRouter.get("/:id/attendees", getEventAttendees);
eventsRouter.post("/", postEvent);
eventsRouter.patch("/:id", updateEvent);
eventsRouter.delete("/:id", deleteEvent);
