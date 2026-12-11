import type { UserSummary } from "../users/user.js";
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
  };
}