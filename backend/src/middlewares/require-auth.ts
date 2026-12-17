import type { RequestHandler } from "express";

import { AppError } from "../errors/app-error.js";
import { verifyAccessToken } from "../lib/token/index.js";
import { USER_STATUSES } from "../lib/user-status.js";
import type { UserRepository } from "../modules/users/user.repository.js";

const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

export function createRequireAuth(users: Pick<UserRepository, "findAccessById">): RequestHandler {
  return async (req, _res, next) => {
    const header = req.get("authorization");
    const token = header?.match(BEARER_PATTERN)?.[1];

    if (!token) {
      next(new AppError(401, "UNAUTHORIZED", "Se requiere autenticación."));
      return;
    }

    const payload = await verifyAccessToken(token);

    if (!payload) {
      next(new AppError(401, "UNAUTHORIZED", "La sesión no es válida o venció."));
      return;
    }

    const access = await users.findAccessById(payload.userId);

    if (!access) {
      next(new AppError(401, "UNAUTHORIZED", "La sesión ya no es válida."));
      return;
    }

    if (access.status !== USER_STATUSES.approved) {
      next(
        new AppError(
          403,
          "ACCOUNT_NOT_APPROVED",
          "Tu cuenta no está aprobada. Iniciá sesión de nuevo para ver el estado de tu solicitud.",
        ),
      );
      return;
    }

    req.user = { userId: payload.userId, role: access.role };
    next();
  };
}
