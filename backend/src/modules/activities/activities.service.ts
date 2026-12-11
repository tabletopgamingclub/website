import type { Activity, CreateActivityData } from "./activity.js";
import type { ActivityRepository } from "./activity.repository.js";

export function createActivitiesService(activities: ActivityRepository) {
  return {
    createActivity(ownerId: string, input: CreateActivityData): Promise<Activity> {
      return activities.create(ownerId, input);
    },

    listOwnActivities(ownerId: string): Promise<Activity[]> {
      return activities.listByOwner(ownerId);
    },
  };
}
