import { AppError } from "../../errors/app-error.js";
import type { PenaltiesService } from "../penalties/penalties.service.js";
import {
  ActivityAlreadyLinkedError,
  ActivityNotLinkedError,
  LinkedEventNotFoundError,
} from "./activity.errors.js";
import type { Activity, CreateActivityData, UpdateActivityData } from "./activity.js";
import type { ActivityRepository } from "./activity.repository.js";

export function createActivitiesService(
  activities: ActivityRepository,
  penalties: Pick<PenaltiesService, "assertUserCanManageActivities">,
) {
  async function assertOwner(userId: string, activityId: string): Promise<void> {
    const ownerId = await activities.findOwnerId(activityId);

    if (!ownerId) {
      throw new AppError(404, "ACTIVITY_NOT_FOUND", "La actividad no existe.");
    }

    if (ownerId !== userId) {
      throw new AppError(403, "FORBIDDEN", "Solo el dueño de la actividad puede modificarla.");
    }
  }

  return {
    async createActivity(ownerId: string, input: CreateActivityData): Promise<Activity> {
      await penalties.assertUserCanManageActivities(ownerId);

      return activities.create(ownerId, input);
    },

    listOwnActivities(ownerId: string): Promise<Activity[]> {
      return activities.listByOwner(ownerId);
    },

    async updateActivity(
      userId: string,
      activityId: string,
      input: UpdateActivityData,
    ): Promise<Activity> {
      await assertOwner(userId, activityId);

      return activities.update(activityId, input);
    },

    async deleteActivity(userId: string, activityId: string): Promise<void> {
      await assertOwner(userId, activityId);

      const deleted = await activities.delete(activityId);

      if (!deleted) {
        throw new AppError(404, "ACTIVITY_NOT_FOUND", "La actividad no existe.");
      }
    },

    async linkToEvent(userId: string, activityId: string, eventId: string): Promise<void> {
      await assertOwner(userId, activityId);
      await penalties.assertUserCanManageActivities(userId);

      try {
        await activities.linkToEvent(activityId, eventId);
      } catch (error) {
        if (error instanceof LinkedEventNotFoundError) {
          throw new AppError(404, "EVENT_NOT_FOUND", "El evento no existe.");
        }

        if (error instanceof ActivityAlreadyLinkedError) {
          throw new AppError(
            409,
            "ACTIVITY_ALREADY_LINKED",
            "La actividad ya está vinculada a ese evento.",
          );
        }

        throw error;
      }
    },

    async unlinkFromEvent(userId: string, activityId: string, eventId: string): Promise<void> {
      await assertOwner(userId, activityId);

      try {
        await activities.unlinkFromEvent(activityId, eventId);
      } catch (error) {
        if (error instanceof ActivityNotLinkedError) {
          throw new AppError(
            404,
            "ACTIVITY_NOT_LINKED",
            "La actividad no está vinculada a ese evento.",
          );
        }

        throw error;
      }
    },
  };
}
