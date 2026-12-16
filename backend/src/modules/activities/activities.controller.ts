import type { RequestHandler } from "express";

import { activitiesService } from "../../container.js";
import { AppError } from "../../errors/app-error.js";
import { parseCreateActivityInput, parseLinkEventInput } from "./activities.validation.js";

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

export const linkActivityToEvent: RequestHandler<{ activityId: string }> = async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const eventId = parseLinkEventInput(req.body);

  await activitiesService.linkToEvent(userId, req.params.activityId, eventId);

  res.status(201).json({ activityId: req.params.activityId, eventId });
};

export const unlinkActivityFromEvent: RequestHandler<{
  activityId: string;
  eventId: string;
}> = async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  await activitiesService.unlinkFromEvent(userId, req.params.activityId, req.params.eventId);

  res.status(204).end();
};
