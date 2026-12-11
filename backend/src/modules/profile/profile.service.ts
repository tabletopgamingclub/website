import { AppError } from "../../errors/app-error.js";
import { DuplicateUsernameError } from "../users/user.errors.js";
import type { UpdateUserData, User } from "../users/user.js";
import type { UserRepository } from "../users/user.repository.js";

export function createProfileService(users: UserRepository) {
  return {
    async getProfile(userId: string): Promise<User> {
      const user = await users.findById(userId);

      if (!user) {
        throw new AppError(401, "UNAUTHORIZED", "La sesión ya no es válida.");
      }

      return user;
    },

    async updateProfile(userId: string, input: UpdateUserData): Promise<User> {
      try {
        return await users.update(userId, input);
      } catch (error) {
        if (error instanceof DuplicateUsernameError) {
          throw new AppError(409, "USERNAME_TAKEN", "Ese nombre de usuario ya está en uso.");
        }

        throw error;
      }
    },
  };
}
