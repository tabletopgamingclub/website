import type { Activity, CreateActivityData, UpdateActivityData } from "./activity.js";

export interface ActivityRepository {
  create(ownerId: string, data: CreateActivityData): Promise<Activity>;
  listByOwner(ownerId: string): Promise<Activity[]>;
  findOwnerId(activityId: string): Promise<string | null>;
  update(activityId: string, data: UpdateActivityData): Promise<Activity>;
  delete(activityId: string): Promise<boolean>;
  linkToEvent(activityId: string, eventId: string): Promise<void>;
  unlinkFromEvent(activityId: string, eventId: string): Promise<void>;
}
