import { createEnsureDefaultAdmin } from "./bootstrap/ensure-default-admin.js";
import { prisma } from "./lib/prisma.js";
import { signAccessToken } from "./lib/token/index.js";
import { createRequireRole } from "./middlewares/require-role.js";
import { createActivitiesService } from "./modules/activities/activities.service.js";
import { PrismaActivityRepository } from "./modules/activities/prisma-activity.repository.js";
import { createAdminService } from "./modules/admin/admin.service.js";
import { createAuthService } from "./modules/auth/auth.service.js";
import { createProfileService } from "./modules/profile/profile.service.js";
import { PrismaUserRepository } from "./modules/users/prisma-user.repository.js";

const users = new PrismaUserRepository(prisma);
const activities = new PrismaActivityRepository(prisma);

export const authService = createAuthService(users, { signAccessToken });
export const profileService = createProfileService(users);
export const adminService = createAdminService(users);
export const requireRole = createRequireRole(users);
export const ensureDefaultAdmin = createEnsureDefaultAdmin(users);
export const activitiesService = createActivitiesService(activities);
