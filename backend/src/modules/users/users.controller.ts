import type { AuthedHandler } from "../../lib/auth-route.js";
import { usersService } from "../../container.js";
import { parsePaginationQuery, toPaginationMeta } from "../../lib/pagination.js";
import {
  parseChangeRoleInput,
  parseUserStatusInput,
  parseUserStatusQuery,
} from "./users.validation.js";

export const getUsers: AuthedHandler = async (req, res) => {
  const pagination = parsePaginationQuery(req.query);
  const status = parseUserStatusQuery(req.query.status);
  const result = await usersService.listUsers(pagination, { status });

  res.status(200).json({
    users: result.items,
    pagination: toPaginationMeta(pagination, result.total),
  });
};

export const changeUserRole: AuthedHandler<{ id: string }> = async (req, res) => {
  const role = parseChangeRoleInput(req.body);
  const user = await usersService.changeUserRole(req.params.id, role);

  res.status(200).json(user);
};

export const changeUserStatus: AuthedHandler<{ id: string }> = async (req, res) => {
  const status = parseUserStatusInput(req.body);
  const user = await usersService.changeUserStatus(req.user.userId, req.params.id, status);

  res.status(200).json(user);
};
