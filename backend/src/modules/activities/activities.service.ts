import { AppError } from "../../errors/app-error.js";
import type { AuthUser } from "../../lib/auth-user.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import { ROLES } from "../../lib/roles.js";
import type { GlossaryTermRepository } from "../glossary/glossary-term.repository.js";
import type { PenaltiesService } from "../penalties/penalties.service.js";
import {
  ActivityAlreadyLinkedError,
  ActivityNotFoundError,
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

function activityNotFoundError(): AppError {
  return new AppError(404, "ACTIVITY_NOT_FOUND", "La actividad no existe.");
}

function eventNotFoundError(): AppError {
  return new AppError(404, "EVENT_NOT_FOUND", "El evento no existe.");
}

export function createActivitiesService(
  activities: ActivityRepository,
  penalties: Pick<PenaltiesService, "assertUserCanManageActivities">,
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
      throw activityNotFoundError();
    }

    return ownerId;
  }

  async function assertOwner(userId: string, activityId: string): Promise<void> {
    const ownerId = await findExistingOwnerId(activityId);

    if (ownerId !== userId) {
      throw new AppError(403, "FORBIDDEN", "Solo el dueño de la actividad puede modificarla.");
    }
  }

  async function assertOwnerOrAdmin(actor: AuthUser, activityId: string): Promise<void> {
    const ownerId = await findExistingOwnerId(activityId);

    if (ownerId === actor.userId || actor.role === ROLES.admin) {
      return;
    }

    throw new AppError(
      403,
      "FORBIDDEN",
      "Solo el dueño de la actividad o un administrador puede modificarla.",
    );
  }

  return {
    async createActivity(actor: AuthUser, input: CreateActivityData): Promise<Activity> {
      await penalties.assertUserCanManageActivities(actor.userId);
      await assertGlossaryTermsExist(input.glossaryTermIds);

      return activities.create(actor.userId, input);
    },

    listOwnActivities(ownerId: string): Promise<Activity[]> {
      return activities.listByOwner(ownerId);
    },

    listAllActivities(pagination: PaginationParams): Promise<PaginatedResult<ActivityWithOwner>> {
      return activities.listAll(pagination);
    },

    async updateActivity(
      actor: AuthUser,
      activityId: string,
      input: UpdateActivityData,
    ): Promise<Activity> {
      await assertOwnerOrAdmin(actor, activityId);
      await assertGlossaryTermsExist(input.glossaryTermIds);

      try {
        return await activities.update(activityId, input);
      } catch (error) {
        if (error instanceof ActivityNotFoundError) {
          throw activityNotFoundError();
        }

        throw error;
      }
    },

    async deleteActivity(actor: AuthUser, activityId: string): Promise<void> {
      await assertOwnerOrAdmin(actor, activityId);

      const deleted = await activities.delete(activityId);

      if (!deleted) {
        throw activityNotFoundError();
      }
    },

    async linkToEvent(actor: AuthUser, activityId: string, eventId: string): Promise<void> {
      await assertOwner(actor.userId, activityId);
      await penalties.assertUserCanManageActivities(actor.userId);

      try {
        await activities.linkToEvent(activityId, eventId);
      } catch (error) {
        if (error instanceof LinkedEventNotFoundError) {
          throw eventNotFoundError();
        }

        if (error instanceof ActivityAlreadyLinkedError) {
          return;
        }

        throw error;
      }
    },

    async unlinkFromEvent(actor: AuthUser, activityId: string, eventId: string): Promise<void> {
      await assertOwnerOrAdmin(actor, activityId);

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
