import type { RequestHandler } from "express";

import { adminService } from "../../container.js";
import { parseChangeRoleInput } from "./admin.validation.js";

export const getUsers: RequestHandler = async (_req, res) => {
  const users = await adminService.listUsers();

  res.status(200).json({ users });
};

export const changeUserRole: RequestHandler<{ id: string }> = async (req, res) => {
  const role = parseChangeRoleInput(req.body);
  const user = await adminService.changeUserRole(req.params.id, role);

  res.status(200).json(user);
};
