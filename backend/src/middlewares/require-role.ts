import type { RequestHandler } from "express";

import { AppError } from "../errors/app-error.js";
import { ROLES } from "../lib/roles.js";

export function createRequireAdmin(): RequestHandler {
  return (req, _res, next) => {
    const user = req.user;

    if (!user) {
      next(new AppError(401, "UNAUTHORIZED", "Se requiere autenticación."));
      return;
    }

    if (user.role !== ROLES.admin) {
      next(new AppError(403, "FORBIDDEN", "No tenés permisos para acceder a este recurso."));
      return;
    }

    next();
  };
}
