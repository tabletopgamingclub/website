import { AppError } from "../../errors/app-error.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import type { UserRole } from "../../lib/roles.js";
import type { UserStatus } from "../../lib/user-status.js";
import type { ActivePenaltySummary, PenaltiesService } from "../penalties/penalties.service.js";
import {
  LastAdminError,
  RoleChangeConflictError,
  UserNotFoundError,
} from "../users/user.errors.js";
import type { User, UserListFilter, UserSummary } from "../users/user.js";
import type { UserRepository } from "../users/user.repository.js";

export interface AdminUserWithPenalty extends UserSummary {
  activePenalty: ActivePenaltySummary | null;
}

export function createAdminService(users: UserRepository, penalties: PenaltiesService) {
  return {
    async listUsers(
      pagination: PaginationParams,
      filter: UserListFilter = {},
    ): Promise<PaginatedResult<AdminUserWithPenalty>> {
      const result = await users.list(pagination, filter);

      const items = await Promise.all(
        result.items.map(async (user) => ({
          ...user,
          activePenalty: await penalties.getActivePenaltyForUser(user.id),
        })),
      );

      return { items, total: result.total };
    },

    async changeUserRole(userId: string, role: UserRole): Promise<User> {
      try {
        return await users.changeRole(userId, role);
      } catch (error) {
        if (error instanceof UserNotFoundError) {
          throw new AppError(404, "USER_NOT_FOUND", "El usuario no existe.");
        }

        if (error instanceof LastAdminError) {
          throw new AppError(
            409,
            "LAST_ADMIN",
            "No se puede quitar el rol al último administrador del club.",
          );
        }

        if (error instanceof RoleChangeConflictError) {
          throw new AppError(
            409,
            "ROLE_CHANGE_CONFLICT",
            "Otro cambio de rol se aplicó al mismo tiempo. Intentá de nuevo.",
          );
        }

        throw error;
      }
    },

    async changeUserStatus(actorId: string, userId: string, status: UserStatus): Promise<User> {
      if (actorId === userId) {
        throw new AppError(409, "SELF_APPROVAL", "No podés aprobar ni rechazar tu propia cuenta.");
      }

      try {
        return await users.changeStatus(userId, status);
      } catch (error) {
        if (error instanceof UserNotFoundError) {
          throw new AppError(404, "USER_NOT_FOUND", "El usuario no existe.");
        }

        throw error;
      }
    },
  };
}
