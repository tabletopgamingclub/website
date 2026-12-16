import { createEnsureDefaultAdmin } from "./bootstrap/ensure-default-admin.js";
import { prisma } from "./lib/prisma.js";
import { signAccessToken } from "./lib/token/index.js";
import { createRequireRole } from "./middlewares/require-role.js";
import { createActivitiesService } from "./modules/activities/activities.service.js";
import { PrismaActivityRepository } from "./modules/activities/prisma-activity.repository.js";
import { createAdminService } from "./modules/admin/admin.service.js";
import { createAuthService } from "./modules/auth/auth.service.js";
import { createPenaltiesService } from "./modules/penalties/penalties.service.js";
import { PrismaPenaltyRepository } from "./modules/penalties/prisma-penalty.repository.js";
import { createEventsService } from "./modules/events/events.service.js";
import { PrismaEventRepository } from "./modules/events/prisma-event.repository.js";
import { createProfileService } from "./modules/profile/profile.service.js";
import { PrismaUserRepository } from "./modules/users/prisma-user.repository.js";

const users = new PrismaUserRepository(prisma);
const penalties = new PrismaPenaltyRepository(prisma);
const events = new PrismaEventRepository(prisma);
const activities = new PrismaActivityRepository(prisma);

export const authService = createAuthService(users, { signAccessToken });
export const penaltiesService = createPenaltiesService(penalties, users);
export const profileService = createProfileService(users, penaltiesService);
export const adminService = createAdminService(users, penaltiesService);
export const eventsService = createEventsService(events);
export const activitiesService = createActivitiesService(activities);
export const requireRole = createRequireRole(users);
export const ensureDefaultAdmin = createEnsureDefaultAdmin(users);
