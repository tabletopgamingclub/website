import type { RequestHandler } from "express";

import { activitiesService } from "../../container.js";
import { AppError } from "../../errors/app-error.js";
import { parseCreateActivityInput } from "./activities.validation.js";

export const createActivity: RequestHandler = async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const input = parseCreateActivityInput(req.body);
  const activity = await activitiesService.createActivity(userId, input);

  res.status(201).json(activity);
};

export const getOwnActivities: RequestHandler = async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const activities = await activitiesService.listOwnActivities(userId);

  res.status(200).json({ activities });
};
