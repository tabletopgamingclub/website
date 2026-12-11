import type { RequestHandler } from "express";

import { AppError } from "../../errors/app-error.js";
import { createEvent, listEvents } from "./events.service.js";
import { parseCreateEventInput } from "./events.validation.js";

export const postEvent: RequestHandler = async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const input = parseCreateEventInput(req.body);
  const event = await createEvent(userId, input);

  res.status(201).json(event);
};

export const getEvents: RequestHandler = async (_req, res) => {
  const events = await listEvents();

  res.status(200).json({ events });
};
