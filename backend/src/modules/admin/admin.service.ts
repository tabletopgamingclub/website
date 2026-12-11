import { AppError } from "../../errors/app-error.js";
import type { UserRole } from "../../lib/roles.js";
import { LastAdminError, RoleChangeConflictError, UserNotFoundError } from "../users/user.errors.js";
import type { User, UserSummary } from "../users/user.js";
import type { UserRepository } from "../users/user.repository.js";
import {
  createPenaltiesService,
  type ActivePenaltySummary,
} from "../penalties/penalties.service.js";

export interface AdminUserWithPenalty extends UserSummary {
  activePenalty: ActivePenaltySummary | null;
}

const penaltiesService = createPenaltiesService();

export function createAdminService(users: UserRepository) {
  return {
    async listUsers(): Promise<AdminUserWithPenalty[]> {
      const userList = await users.list();

      return Promise.all(
        userList.map(async (user) => ({
          ...user,
          activePenalty: await penaltiesService.getActivePenaltyForUser(user.id),
        })),
      );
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
  };
}