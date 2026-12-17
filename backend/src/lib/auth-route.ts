import type { NextFunction, Request, RequestHandler, Response } from "express";

import { requireAdmin, requireAuth } from "../container.js";
import type { AuthUser } from "./auth-user.js";

export type AuthedRequest<
  P = Request["params"],
  ResBody = unknown,
  ReqBody = unknown,
  ReqQuery = Request["query"],
> = Request<P, ResBody, ReqBody, ReqQuery> & { user: AuthUser };

export type AuthedHandler<
  P = Request["params"],
  ResBody = unknown,
  ReqBody = unknown,
  ReqQuery = Request["query"],
> = (
  req: AuthedRequest<P, ResBody, ReqBody, ReqQuery>,
  res: Response<ResBody>,
  next: NextFunction,
) => unknown;

export function memberRoute<P, ResBody, ReqBody, ReqQuery>(
  handler: AuthedHandler<P, ResBody, ReqBody, ReqQuery>,
): RequestHandler<P, ResBody, ReqBody, ReqQuery>[] {
  const middleware = requireAuth as RequestHandler<P, ResBody, ReqBody, ReqQuery>;

  return [middleware, handler as RequestHandler<P, ResBody, ReqBody, ReqQuery>];
}

export function adminRoute<P, ResBody, ReqBody, ReqQuery>(
  handler: AuthedHandler<P, ResBody, ReqBody, ReqQuery>,
): RequestHandler<P, ResBody, ReqBody, ReqQuery>[] {
  const auth = requireAuth as RequestHandler<P, ResBody, ReqBody, ReqQuery>;
  const admin = requireAdmin as RequestHandler<P, ResBody, ReqBody, ReqQuery>;

  return [auth, admin, handler as RequestHandler<P, ResBody, ReqBody, ReqQuery>];
}
