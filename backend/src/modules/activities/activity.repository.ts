import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type {
  Activity,
  ActivityWithOwner,
  CreateActivityData,
  UpdateActivityData,
} from "./activity.js";

export interface ActivityRepository {
  create(ownerId: string, data: CreateActivityData): Promise<Activity>;
  listByOwner(ownerId: string): Promise<Activity[]>;
  listAll(pagination: PaginationParams): Promise<PaginatedResult<ActivityWithOwner>>;
  findOwnerId(activityId: string): Promise<string | null>;
  update(activityId: string, data: UpdateActivityData): Promise<Activity>;
  delete(activityId: string): Promise<boolean>;
  linkToEvent(activityId: string, eventId: string): Promise<void>;
  unlinkFromEvent(activityId: string, eventId: string): Promise<void>;
}
