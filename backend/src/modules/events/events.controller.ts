import type { RequestHandler } from "express";

import { eventsService } from "../../container.js";
import { AppError } from "../../errors/app-error.js";
import { parseCreateEventInput } from "./events.validation.js";

export const postEvent: RequestHandler = async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const input = parseCreateEventInput(req.body);
  const event = await eventsService.createEvent(userId, input);

  res.status(201).json(event);
};

export const getEvents: RequestHandler = async (_req, res) => {
  const events = await eventsService.listEvents();

  res.status(200).json({ events });
};

export const getEvent: RequestHandler<{ id: string }> = async (req, res) => {
  const event = await eventsService.getEventDetail(req.params.id);

  res.status(200).json(event);
};
