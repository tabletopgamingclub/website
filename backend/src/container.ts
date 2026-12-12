import { createEnsureDefaultAdmin } from "./bootstrap/ensure-default-admin.js";
import { prisma } from "./lib/prisma.js";
import { signAccessToken } from "./lib/token/index.js";
import { createRequireRole } from "./middlewares/require-role.js";
import { createAdminService } from "./modules/admin/admin.service.js";
import { createAuthService } from "./modules/auth/auth.service.js";
import { createGlossaryService } from "./modules/glossary/glossary.service.js";
import { PrismaGlossaryTermRepository } from "./modules/glossary/prisma-glossary-term.repository.js";
import { createProfileService } from "./modules/profile/profile.service.js";
import { PrismaUserRepository } from "./modules/users/prisma-user.repository.js";

const users = new PrismaUserRepository(prisma);
const glossaryTerms = new PrismaGlossaryTermRepository(prisma);

export const authService = createAuthService(users, { signAccessToken });
export const profileService = createProfileService(users);
export const adminService = createAdminService(users);
export const glossaryService = createGlossaryService(glossaryTerms);
export const requireRole = createRequireRole(users);
export const ensureDefaultAdmin = createEnsureDefaultAdmin(users);
