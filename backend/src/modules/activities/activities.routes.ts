import { Router } from "express";

import { requireAuth } from "../../middlewares/require-auth.js";
import { createActivity, getOwnActivities } from "./activities.controller.js";

export const activitiesRouter = Router();

activitiesRouter.use(requireAuth);

activitiesRouter.post("/", createActivity);
activitiesRouter.get("/mine", getOwnActivities);
