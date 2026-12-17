import { AppError } from "../../errors/app-error.js";
import type { ActivePenaltySummary, PenaltiesService } from "../penalties/penalties.service.js";
import { DuplicateUsernameError, UserNotFoundError } from "../users/user.errors.js";
import type { UpdateUserData, User } from "../users/user.js";
import type { UserRepository } from "../users/user.repository.js";

export interface UserProfileWithPenalty extends User {
  activePenalty: ActivePenaltySummary | null;
}

export function createProfileService(users: UserRepository, penalties: PenaltiesService) {
  return {
    async getProfile(userId: string): Promise<UserProfileWithPenalty> {
      const user = await users.findById(userId);

      if (!user) {
        throw new AppError(401, "UNAUTHORIZED", "La sesión ya no es válida.");
      }

      const activePenalty = await penalties.getActivePenaltyForUser(userId);

      return { ...user, activePenalty };
    },

    async updateProfile(userId: string, input: UpdateUserData): Promise<UserProfileWithPenalty> {
      try {
        const user = await users.update(userId, input);
        const activePenalty = await penalties.getActivePenaltyForUser(userId);

        return { ...user, activePenalty };
      } catch (error) {
        if (error instanceof DuplicateUsernameError) {
          throw new AppError(409, "USERNAME_TAKEN", "Ese nombre de usuario ya está en uso.");
        }

        if (error instanceof UserNotFoundError) {
          throw new AppError(401, "UNAUTHORIZED", "La sesión ya no es válida.");
        }

        throw error;
      }
    },
  };
}
