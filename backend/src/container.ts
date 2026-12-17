import { prisma } from "./lib/prisma.js";
import { createEnsureDefaultAdmin } from "./bootstrap/ensure-default-admin.js";
import { signAccessToken } from "./lib/token/index.js";
import { createRequireAuth } from "./middlewares/require-auth.js";
import { createRequireAdmin } from "./middlewares/require-role.js";
import { createActivitiesService } from "./modules/activities/activities.service.js";
import { createUsersService } from "./modules/users/users.service.js";
import { createAuthService } from "./modules/auth/auth.service.js";
import { createEventAttendanceService } from "./modules/events/event-attendance.service.js";
import { createEventsService } from "./modules/events/events.service.js";
import { createGlossaryCategoriesService } from "./modules/glossary-categories/glossary-categories.service.js";
import { createGlossaryService } from "./modules/glossary/glossary.service.js";
import { createPenaltiesService } from "./modules/penalties/penalties.service.js";
import { createProfileService } from "./modules/profile/profile.service.js";
import { createPresenceService } from "./modules/realtime/presence.service.js";
import { createRealtimeHub } from "./modules/realtime/realtime-hub.js";
import { RealtimeTicketStore } from "./modules/realtime/realtime-ticket.store.js";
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

export const realtimeHub = createRealtimeHub();
export const realtimeTickets = new RealtimeTicketStore();
export const presenceService = createPresenceService(realtimeHub, users);
export const ensureDefaultAdmin = createEnsureDefaultAdmin(users);
export const requireAuth = createRequireAuth(users);
export const requireAdmin = createRequireAdmin();
export const authService = createAuthService(users, { signAccessToken });
export const penaltiesService = createPenaltiesService(penalties, users);
export const profileService = createProfileService(users, penaltiesService);
export const usersService = createUsersService(users, penaltiesService, realtimeHub);
export const eventsService = createEventsService(events);
export const eventAttendanceService = createEventAttendanceService(eventAttendances, events, {
  attendanceChanged(eventId, count) {
    realtimeHub.broadcast({ type: "attendance", eventId, count });
  },
});
export const activitiesService = createActivitiesService(
  activities,
  penaltiesService,
  glossaryTerms,
);
export const glossaryService = createGlossaryService(glossaryTerms);
export const glossaryCategoriesService = createGlossaryCategoriesService(glossaryCategories);
