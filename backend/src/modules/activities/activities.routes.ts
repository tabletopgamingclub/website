import { Router } from "express";

import { requireAuth } from "../../middlewares/require-auth.js";
import {
  createActivity,
  deleteActivity,
  getOwnActivities,
  linkActivityToEvent,
  unlinkActivityFromEvent,
  updateActivity,
} from "./activities.controller.js";

export const activitiesRouter = Router();

activitiesRouter.use(requireAuth);

activitiesRouter.post("/", createActivity);
activitiesRouter.get("/mine", getOwnActivities);
activitiesRouter.patch("/:id", updateActivity);
activitiesRouter.delete("/:id", deleteActivity);
activitiesRouter.post("/:activityId/events", linkActivityToEvent);
activitiesRouter.delete("/:activityId/events/:eventId", unlinkActivityFromEvent);
