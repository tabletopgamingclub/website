import type { RequestHandler } from "express";

import { AppError } from "../errors/app-error.js";
import { prisma } from "../lib/prisma.js";
import { verifyAccessToken } from "../lib/token/index.js";

const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

export const requireAuth: RequestHandler = async (req, _res, next) => {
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

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { role: true },
  });

  if (!user) {
    next(new AppError(401, "UNAUTHORIZED", "La sesión ya no es válida."));
    return;
  }

  req.user = { ...payload, role: user.role };
  next();
};
