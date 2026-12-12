import type { ActivePenaltySummary, PenaltiesService } from "../penalties/penalties.service.js";
import type { UserSummary } from "../users/user.js";
import type { UserRepository } from "../users/user.repository.js";

export interface AdminUserWithPenalty extends UserSummary {
  activePenalty: ActivePenaltySummary | null;
}

export function createAdminService(users: UserRepository, penalties: PenaltiesService) {
  return {
    async listUsers(): Promise<AdminUserWithPenalty[]> {
      const userList = await users.list();

      return Promise.all(
        userList.map(async (user) => ({
          ...user,
          activePenalty: await penalties.getActivePenaltyForUser(user.id),
        })),
      );
    },
  };
}
