import type { RequestHandler } from "express";

import { adminService } from "../../container.js";
import { AppError } from "../../errors/app-error.js";
import { parsePaginationQuery, toPaginationMeta } from "../../lib/pagination.js";
import {
  parseApprovalInput,
  parseChangeRoleInput,
  parseUserStatusQuery,
} from "./admin.validation.js";

export const getUsers: RequestHandler = async (req, res) => {
  const pagination = parsePaginationQuery(req.query);
  const status = parseUserStatusQuery(req.query.status);
  const result = await adminService.listUsers(pagination, { status });

  res.status(200).json({
    users: result.items,
    pagination: toPaginationMeta(pagination, result.total),
  });
};

export const changeUserRole: RequestHandler<{ id: string }> = async (req, res) => {
  const role = parseChangeRoleInput(req.body);
  const user = await adminService.changeUserRole(req.params.id, role);

  res.status(200).json(user);
};

export const changeUserApproval: RequestHandler<{ id: string }> = async (req, res) => {
  const actorId = req.user?.userId;

  if (!actorId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const status = parseApprovalInput(req.body);
  const user = await adminService.changeUserStatus(actorId, req.params.id, status);

  res.status(200).json(user);
};
