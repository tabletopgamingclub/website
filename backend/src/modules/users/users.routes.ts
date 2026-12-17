import { Router } from "express";

import { adminRoute } from "../../lib/auth-route.js";
import { changeUserRole, changeUserStatus, getUsers } from "./users.controller.js";
import { deleteUserPenalty, postUserPenalty } from "../penalties/penalties.controller.js";

export const usersRouter = Router();

usersRouter.get("/", ...adminRoute(getUsers));
usersRouter.patch("/:id/role", ...adminRoute(changeUserRole));
usersRouter.patch("/:id/status", ...adminRoute(changeUserStatus));
usersRouter.post("/:id/penalties", ...adminRoute(postUserPenalty));
usersRouter.delete("/:id/penalties/:penaltyId", ...adminRoute(deleteUserPenalty));
