import { rateLimit } from "express-rate-limit";

import { AppError } from "../errors/app-error.js";

const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 10;

export const loginRateLimiter = rateLimit({
  windowMs: LOGIN_RATE_LIMIT_WINDOW_MS,
  limit: LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (_req, _res, next) => {
    next(
      new AppError(
        429,
        "TOO_MANY_REQUESTS",
        "Demasiados intentos de inicio de sesión. Probá de nuevo en unos minutos.",
      ),
    );
  },
});
