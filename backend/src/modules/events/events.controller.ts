import type { RequestHandler } from "express";

import type { AuthedHandler } from "../../lib/auth-route.js";
import { eventAttendanceService, eventsService } from "../../container.js";
import { parsePaginationQuery, toPaginationMeta } from "../../lib/pagination.js";
import {
  parseCreateEventInput,
  parseEventListScope,
  parseEventMonth,
  parseUpdateEventInput,
} from "./events.validation.js";

export const postEvent: AuthedHandler = async (req, res) => {
  const input = parseCreateEventInput(req.body);
  const event = await eventsService.createEvent(req.user.userId, input);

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

export const updateEvent: AuthedHandler<{ id: string }> = async (req, res) => {
  const input = parseUpdateEventInput(req.body);
  const event = await eventsService.updateEvent(req.params.id, input);

  res.status(200).json(event);
};

export const deleteEvent: AuthedHandler<{ id: string }> = async (req, res) => {
  await eventsService.deleteEvent(req.params.id);

  res.status(204).end();
};

export const getEventAttendance: AuthedHandler<{ id: string }> = async (req, res) => {
  const isAttending = await eventAttendanceService.isAttending(req.user.userId, req.params.id);

  res.status(200).json({ isAttending });
};

export const attendEvent: AuthedHandler<{ id: string }> = async (req, res) => {
  await eventAttendanceService.attend(req.user.userId, req.params.id);

  res.status(201).json({ eventId: req.params.id, isAttending: true });
};

export const leaveEvent: AuthedHandler<{ id: string }> = async (req, res) => {
  await eventAttendanceService.leave(req.user.userId, req.params.id);

  res.status(204).end();
};

export const getEventAttendees: AuthedHandler<{ id: string }> = async (req, res) => {
  const attendees = await eventAttendanceService.listAttendees(req.params.id);

  res.status(200).json({ attendees });
};
