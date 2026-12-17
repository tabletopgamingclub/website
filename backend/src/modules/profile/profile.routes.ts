import { Router } from "express";

import { requireAuth } from "../../container.js";
import { getProfile, updateProfile } from "./profile.controller.js";

export const profileRouter = Router();

profileRouter.get("/", requireAuth, getProfile);
profileRouter.patch("/", requireAuth, updateProfile);
