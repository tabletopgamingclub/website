import type { Activity, CreateActivityData } from "./activity.js";

export interface ActivityRepository {
  create(ownerId: string, data: CreateActivityData): Promise<Activity>;
  listByOwner(ownerId: string): Promise<Activity[]>;
}
