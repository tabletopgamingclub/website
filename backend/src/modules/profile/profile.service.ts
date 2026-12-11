import { AppError } from "../../errors/app-error.js";
import { DuplicateUsernameError } from "../users/user.errors.js";
import type { UpdateUserData, User } from "../users/user.js";
import type { UserRepository } from "../users/user.repository.js";
import {
  createPenaltiesService,
  type ActivePenaltySummary,
} from "../penalties/penalties.service.js";

export interface UserProfileWithPenalty extends User {
  activePenalty: ActivePenaltySummary | null;
}

const penaltiesService = createPenaltiesService();

export function createProfileService(users: UserRepository) {
  return {
    async getProfile(userId: string): Promise<UserProfileWithPenalty> {
      const user = await users.findById(userId);

      if (!user) {
        throw new AppError(401, "UNAUTHORIZED", "La sesión ya no es válida.");
      }

      const activePenalty = await penaltiesService.getActivePenaltyForUser(userId);

      return { ...user, activePenalty };
    },

    async updateProfile(userId: string, input: UpdateUserData): Promise<UserProfileWithPenalty> {
      try {
        const user = await users.update(userId, input);
        const activePenalty = await penaltiesService.getActivePenaltyForUser(userId);

        return { ...user, activePenalty };
      } catch (error) {
        if (error instanceof DuplicateUsernameError) {
          throw new AppError(409, "USERNAME_TAKEN", "Ese nombre de usuario ya está en uso.");
        }

        throw error;
      }
    },
  };
}