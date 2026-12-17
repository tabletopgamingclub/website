import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireAuth, requireRole } from "../../container.js";
import {
  createActivity,
  deleteActivity,
  getAllActivities,
  getOwnActivities,
  linkActivityToEvent,
  unlinkActivityFromEvent,
  updateActivity,
} from "./activities.controller.js";

export const activitiesRouter = Router();

activitiesRouter.use(requireAuth);

activitiesRouter.get("/", requireRole(ROLES.admin), getAllActivities);
activitiesRouter.post("/", createActivity);
activitiesRouter.get("/mine", getOwnActivities);
activitiesRouter.patch("/:id", updateActivity);
activitiesRouter.delete("/:id", deleteActivity);
activitiesRouter.post("/:activityId/events", linkActivityToEvent);
activitiesRouter.delete("/:activityId/events/:eventId", unlinkActivityFromEvent);
