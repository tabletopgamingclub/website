import { AppError } from "../../errors/app-error.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import { ROLES } from "../../lib/roles.js";
import type { GlossaryTermRepository } from "../glossary/glossary-term.repository.js";
import type { PenaltiesService } from "../penalties/penalties.service.js";
import type { UserRepository } from "../users/user.repository.js";
import {
  ActivityAlreadyLinkedError,
  ActivityNotLinkedError,
  LinkedEventNotFoundError,
} from "./activity.errors.js";
import type {
  Activity,
  ActivityWithOwner,
  CreateActivityData,
  UpdateActivityData,
} from "./activity.js";
import type { ActivityRepository } from "./activity.repository.js";

export function createActivitiesService(
  activities: ActivityRepository,
  penalties: Pick<PenaltiesService, "assertUserCanManageActivities">,
  users: Pick<UserRepository, "findRoleById">,
  glossaryTerms: Pick<GlossaryTermRepository, "countApprovedByIds">,
) {
  async function assertGlossaryTermsExist(termIds: string[] | undefined): Promise<void> {
    if (!termIds || termIds.length === 0) {
      return;
    }

    if ((await glossaryTerms.countApprovedByIds(termIds)) !== termIds.length) {
      throw new AppError(400, "VALIDATION_ERROR", "Datos de la actividad inválidos.", {
        glossaryTermIds: "Alguno de los términos elegidos ya no está en el glosario.",
      });
    }
  }

  async function findExistingOwnerId(activityId: string): Promise<string> {
    const ownerId = await activities.findOwnerId(activityId);

    if (!ownerId) {
      throw new AppError(404, "ACTIVITY_NOT_FOUND", "La actividad no existe.");
    }

    return ownerId;
  }

  async function assertOwner(userId: string, activityId: string): Promise<void> {
    const ownerId = await findExistingOwnerId(activityId);

    if (ownerId !== userId) {
      throw new AppError(403, "FORBIDDEN", "Solo el dueño de la actividad puede modificarla.");
    }
  }

  async function assertOwnerOrAdmin(userId: string, activityId: string): Promise<void> {
    const ownerId = await findExistingOwnerId(activityId);

    if (ownerId === userId) {
      return;
    }

    const role = await users.findRoleById(userId);

    if (role !== ROLES.admin) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "Solo el dueño de la actividad o un administrador puede modificarla.",
      );
    }
  }

  return {
    async createActivity(ownerId: string, input: CreateActivityData): Promise<Activity> {
      await penalties.assertUserCanManageActivities(ownerId);
      await assertGlossaryTermsExist(input.glossaryTermIds);

      return activities.create(ownerId, input);
    },

    listOwnActivities(ownerId: string): Promise<Activity[]> {
      return activities.listByOwner(ownerId);
    },

    listAllActivities(pagination: PaginationParams): Promise<PaginatedResult<ActivityWithOwner>> {
      return activities.listAll(pagination);
    },

    async updateActivity(
      userId: string,
      activityId: string,
      input: UpdateActivityData,
    ): Promise<Activity> {
      await assertOwnerOrAdmin(userId, activityId);
      await assertGlossaryTermsExist(input.glossaryTermIds);

      return activities.update(activityId, input);
    },

    async deleteActivity(userId: string, activityId: string): Promise<void> {
      await assertOwnerOrAdmin(userId, activityId);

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
      await assertOwnerOrAdmin(userId, activityId);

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
