import { Router } from "express";

import { memberRoute } from "../../lib/auth-route.js";
import { getProfile, updateProfile } from "./profile.controller.js";

export const profileRouter = Router();

profileRouter.get("/", ...memberRoute(getProfile));
profileRouter.patch("/", ...memberRoute(updateProfile));
