import type { UserSummary } from "../users/user.js";
import type { UserRepository } from "../users/user.repository.js";

export function createAdminService(users: UserRepository) {
  return {
    listUsers(): Promise<UserSummary[]> {
      return users.list();
    },
  };
}
