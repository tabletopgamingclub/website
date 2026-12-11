import type { RequestHandler } from "express";

import { adminService } from "../../container.js";

export const getUsers: RequestHandler = async (_req, res) => {
  const users = await adminService.listUsers();

  res.status(200).json({ users });
};
