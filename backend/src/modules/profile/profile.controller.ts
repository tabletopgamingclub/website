import type { RequestHandler } from "express";

import { profileService } from "../../container.js";
import { AppError } from "../../errors/app-error.js";
import { parseUpdateProfileInput } from "./profile.validation.js";

export const getProfile: RequestHandler = async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const profile = await profileService.getProfile(userId);

  res.status(200).json(profile);
};

export const updateProfile: RequestHandler = async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const input = parseUpdateProfileInput(req.body);
  const profile = await profileService.updateProfile(userId, input);

  res.status(200).json(profile);
};
