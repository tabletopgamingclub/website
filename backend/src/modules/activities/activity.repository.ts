import type { Activity, CreateActivityData } from "./activity.js";

export interface ActivityRepository {
  create(ownerId: string, data: CreateActivityData): Promise<Activity>;
  listByOwner(ownerId: string): Promise<Activity[]>;
  findOwnerId(activityId: string): Promise<string | null>;
  linkToEvent(activityId: string, eventId: string): Promise<void>;
  unlinkFromEvent(activityId: string, eventId: string): Promise<void>;
}
