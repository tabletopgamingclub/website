import type { AuthedHandler } from "../../lib/auth-route.js";
import { adminService } from "../../container.js";
import { parsePaginationQuery, toPaginationMeta } from "../../lib/pagination.js";
import {
  parseApprovalInput,
  parseChangeRoleInput,
  parseUserStatusQuery,
} from "./admin.validation.js";

export const getUsers: AuthedHandler = async (req, res) => {
  const pagination = parsePaginationQuery(req.query);
  const status = parseUserStatusQuery(req.query.status);
  const result = await adminService.listUsers(pagination, { status });

  res.status(200).json({
    users: result.items,
    pagination: toPaginationMeta(pagination, result.total),
  });
};

export const changeUserRole: AuthedHandler<{ id: string }> = async (req, res) => {
  const role = parseChangeRoleInput(req.body);
  const user = await adminService.changeUserRole(req.params.id, role);

  res.status(200).json(user);
};

export const changeUserApproval: AuthedHandler<{ id: string }> = async (req, res) => {
  const status = parseApprovalInput(req.body);
  const user = await adminService.changeUserStatus(req.user.userId, req.params.id, status);

  res.status(200).json(user);
};
