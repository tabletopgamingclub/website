import type { RequestHandler } from "express";

import { eventAttendanceService, eventsService } from "../../container.js";
import { AppError } from "../../errors/app-error.js";
import { parsePaginationQuery, toPaginationMeta } from "../../lib/pagination.js";
import {
  parseCreateEventInput,
  parseEventListScope,
  parseEventMonth,
  parseUpdateEventInput,
} from "./events.validation.js";

export const postEvent: RequestHandler = async (req, res) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  const input = parseCreateEventInput(req.body);
  const event = await eventsService.createEvent(userId, input);

  res.status(201).json(event);
};

export const getEvents: RequestHandler = async (req, res) => {
  const month = parseEventMonth(req.query.month);
  const scope = parseEventListScope(req.query.scope);
  const pagination = parsePaginationQuery(req.query);
  const result = month
    ? await eventsService.listEventsInRange(month, pagination)
    : await eventsService.listEvents(scope, pagination);

  res.status(200).json({
    events: result.items,
    pagination: toPaginationMeta(pagination, result.total),
  });
};

export const getEvent: RequestHandler<{ id: string }> = async (req, res) => {
  const event = await eventsService.getEventDetail(req.params.id);

  res.status(200).json(event);
};

export const updateEvent: RequestHandler<{ id: string }> = async (req, res) => {
  const input = parseUpdateEventInput(req.body);
  const event = await eventsService.updateEvent(req.params.id, input);

  res.status(200).json(event);
};

export const deleteEvent: RequestHandler<{ id: string }> = async (req, res) => {
  await eventsService.deleteEvent(req.params.id);

  res.status(204).end();
};

function requireUserId(userId: string | undefined): string {
  if (!userId) {
    throw new AppError(401, "UNAUTHORIZED", "Se requiere autenticación.");
  }

  return userId;
}

export const getEventAttendance: RequestHandler<{ id: string }> = async (req, res) => {
  const userId = requireUserId(req.user?.userId);
  const isAttending = await eventAttendanceService.isAttending(userId, req.params.id);

  res.status(200).json({ isAttending });
};

export const attendEvent: RequestHandler<{ id: string }> = async (req, res) => {
  const userId = requireUserId(req.user?.userId);

  await eventAttendanceService.attend(userId, req.params.id);

  res.status(201).json({ eventId: req.params.id, isAttending: true });
};

export const leaveEvent: RequestHandler<{ id: string }> = async (req, res) => {
  const userId = requireUserId(req.user?.userId);

  await eventAttendanceService.leave(userId, req.params.id);

  res.status(204).end();
};

export const getEventAttendees: RequestHandler<{ id: string }> = async (req, res) => {
  const attendees = await eventAttendanceService.listAttendees(req.params.id);

  res.status(200).json({ attendees });
};
