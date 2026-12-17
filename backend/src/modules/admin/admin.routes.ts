import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireAuth, requireRole } from "../../container.js";
import { changeUserApproval, changeUserRole, getUsers } from "./admin.controller.js";
import { deleteUserPenalty, postUserPenalty } from "../penalties/penalties.controller.js";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole(ROLES.admin));

adminRouter.get("/users", getUsers);
adminRouter.patch("/users/:id/role", changeUserRole);
adminRouter.patch("/users/:id/approval", changeUserApproval);
adminRouter.post("/users/:id/penalties", postUserPenalty);
adminRouter.delete("/users/:id/penalties/:penaltyId", deleteUserPenalty);
