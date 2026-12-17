import type { AuthedHandler } from "../../lib/auth-route.js";
import { activitiesService } from "../../container.js";
import { parsePaginationQuery, toPaginationMeta } from "../../lib/pagination.js";
import {
  parseCreateActivityInput,
  parseLinkEventInput,
  parseUpdateActivityInput,
} from "./activities.validation.js";

export const createActivity: AuthedHandler = async (req, res) => {
  const input = parseCreateActivityInput(req.body);
  const activity = await activitiesService.createActivity(req.user, input);

  res.status(201).json(activity);
};

export const getOwnActivities: AuthedHandler = async (req, res) => {
  const activities = await activitiesService.listOwnActivities(req.user.userId);

  res.status(200).json({ activities });
};

export const getAllActivities: AuthedHandler = async (req, res) => {
  const pagination = parsePaginationQuery(req.query);
  const result = await activitiesService.listAllActivities(pagination);

  res.status(200).json({
    activities: result.items,
    pagination: toPaginationMeta(pagination, result.total),
  });
};

export const linkActivityToEvent: AuthedHandler<{ activityId: string }> = async (req, res) => {
  const eventId = parseLinkEventInput(req.body);

  await activitiesService.linkToEvent(req.user, req.params.activityId, eventId);

  res.status(201).json({ activityId: req.params.activityId, eventId });
};

export const unlinkActivityFromEvent: AuthedHandler<{
  activityId: string;
  eventId: string;
}> = async (req, res) => {
  await activitiesService.unlinkFromEvent(req.user, req.params.activityId, req.params.eventId);

  res.status(204).end();
};

export const updateActivity: AuthedHandler<{ id: string }> = async (req, res) => {
  const input = parseUpdateActivityInput(req.body);
  const activity = await activitiesService.updateActivity(req.user, req.params.id, input);

  res.status(200).json(activity);
};

export const deleteActivity: AuthedHandler<{ id: string }> = async (req, res) => {
  await activitiesService.deleteActivity(req.user, req.params.id);

  res.status(204).end();
};
