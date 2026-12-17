import { Router } from "express";

import { adminRoute, memberRoute } from "../../lib/auth-route.js";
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

activitiesRouter.get("/", ...adminRoute(getAllActivities));
activitiesRouter.post("/", ...memberRoute(createActivity));
activitiesRouter.get("/mine", ...memberRoute(getOwnActivities));
activitiesRouter.patch("/:id", ...memberRoute(updateActivity));
activitiesRouter.delete("/:id", ...memberRoute(deleteActivity));
activitiesRouter.put("/:activityId/events/:eventId", ...memberRoute(linkActivityToEvent));
activitiesRouter.delete("/:activityId/events/:eventId", ...memberRoute(unlinkActivityFromEvent));
