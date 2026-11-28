import type { UserRole } from "../lib/roles.js";
import type { AccessTokenPayload } from "../lib/token/index.js";

declare global {
  namespace Express {
    interface Request {
      user?: AccessTokenPayload & { role: UserRole };
    }
  }
}

export {};
