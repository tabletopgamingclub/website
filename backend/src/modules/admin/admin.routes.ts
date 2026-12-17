import { Router } from "express";

import { adminRoute } from "../../lib/auth-route.js";
import { changeUserApproval, changeUserRole, getUsers } from "./admin.controller.js";
import { deleteUserPenalty, postUserPenalty } from "../penalties/penalties.controller.js";

export const adminRouter = Router();

adminRouter.get("/users", ...adminRoute(getUsers));
adminRouter.patch("/users/:id/role", ...adminRoute(changeUserRole));
adminRouter.patch("/users/:id/approval", ...adminRoute(changeUserApproval));
adminRouter.post("/users/:id/penalties", ...adminRoute(postUserPenalty));
adminRouter.delete(
  "/users/:id/penalties/:penaltyId",
  ...adminRoute(deleteUserPenalty),
);
