import { Router } from "express";

import { adminRoute, memberRoute } from "../../lib/auth-route.js";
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
eventsRouter.get("/:id/attendance/me", ...memberRoute(getEventAttendance));
eventsRouter.post("/:id/attendance/me", ...memberRoute(attendEvent));
eventsRouter.delete("/:id/attendance/me", ...memberRoute(leaveEvent));
eventsRouter.get("/:id/attendees", ...adminRoute(getEventAttendees));
eventsRouter.post("/", ...adminRoute(postEvent));
eventsRouter.patch("/:id", ...adminRoute(updateEvent));
eventsRouter.delete("/:id", ...adminRoute(deleteEvent));
