import { prisma } from "./lib/prisma.js";
import { createEnsureDefaultAdmin } from "./bootstrap/ensure-default-admin.js";
import { signAccessToken } from "./lib/token/index.js";
import { createRequireAuth } from "./middlewares/require-auth.js";
import { createRequireRole } from "./middlewares/require-role.js";
import { createActivitiesService } from "./modules/activities/activities.service.js";
import { createAdminService } from "./modules/admin/admin.service.js";
import { createAuthService } from "./modules/auth/auth.service.js";
import { createEventAttendanceService } from "./modules/events/event-attendance.service.js";
import { createEventsService } from "./modules/events/events.service.js";
import { createGlossaryCategoriesService } from "./modules/glossary-categories/glossary-categories.service.js";
import { createGlossaryService } from "./modules/glossary/glossary.service.js";
import { createPenaltiesService } from "./modules/penalties/penalties.service.js";
import { createProfileService } from "./modules/profile/profile.service.js";
import { PrismaUserRepository } from "./modules/users/prisma-user.repository.js";
import { PrismaEventRepository } from "./modules/events/prisma-event.repository.js";
import { PrismaEventAttendanceRepository } from "./modules/events/prisma-event-attendance.repository.js";
import { PrismaActivityRepository } from "./modules/activities/prisma-activity.repository.js";
import { PrismaPenaltyRepository } from "./modules/penalties/prisma-penalty.repository.js";
import { PrismaGlossaryTermRepository } from "./modules/glossary/prisma-glossary-term.repository.js";
import { PrismaGlossaryCategoryRepository } from "./modules/glossary-categories/prisma-glossary-category.repository.js";

const users = new PrismaUserRepository(prisma);
const events = new PrismaEventRepository(prisma);
const eventAttendances = new PrismaEventAttendanceRepository(prisma);
const activities = new PrismaActivityRepository(prisma);
const penalties = new PrismaPenaltyRepository(prisma);
const glossaryTerms = new PrismaGlossaryTermRepository(prisma);
const glossaryCategories = new PrismaGlossaryCategoryRepository(prisma);

export const ensureDefaultAdmin = createEnsureDefaultAdmin(users);
export const requireAuth = createRequireAuth(users);
export const requireRole = createRequireRole(users);
export const authService = createAuthService(users, { signAccessToken });
export const penaltiesService = createPenaltiesService(penalties, users);
export const profileService = createProfileService(users, penaltiesService);
export const adminService = createAdminService(users, penaltiesService);
export const eventsService = createEventsService(events);
export const eventAttendanceService = createEventAttendanceService(eventAttendances, events);
export const activitiesService = createActivitiesService(
  activities,
  penaltiesService,
  users,
  glossaryTerms,
);
export const glossaryService = createGlossaryService(glossaryTerms, users);
export const glossaryCategoriesService = createGlossaryCategoriesService(glossaryCategories);
