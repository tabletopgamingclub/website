import { Router } from "express";

import { loginRateLimiter } from "../../middlewares/login-rate-limit.js";
import { login, register } from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/login", loginRateLimiter, login);
authRouter.post("/register", register);
