import type { RequestHandler } from "express";

import { authService } from "../../container.js";
import { parseLoginInput } from "./auth.validation.js";

export const login: RequestHandler = async (req, res) => {
  const body: unknown = req.body;
  const input = parseLoginInput(body);
  const result = await authService.login(input);

  res.status(200).json(result);
};
