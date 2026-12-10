import type { RequestHandler } from "express";

import { AppError } from "../errors/app-error.js";
import type { UserRole } from "../lib/roles.js";
import type { UserRepository } from "../modules/users/user.repository.js";

export function createRequireRole(users: UserRepository): (...roles: UserRole[]) => RequestHandler {
  return (...roles: UserRole[]) => {
    return async (req, _res, next) => {
      const userId = req.user?.userId;

      if (!userId) {
        next(new AppError(401, "UNAUTHORIZED", "Se requiere autenticación."));
        return;
      }

      const role = await users.findRoleById(userId);

      if (role === null) {
        next(new AppError(401, "UNAUTHORIZED", "La sesión ya no es válida."));
        return;
      }

      if (!roles.includes(role)) {
        next(new AppError(403, "FORBIDDEN", "No tenés permisos para acceder a este recurso."));
        return;
      }

      next();
    };
  };
}
