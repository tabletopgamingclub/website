import { Router } from "express";

import { activitiesRouter } from "./modules/activities/activities.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { eventsRouter } from "./modules/events/events.routes.js";
import { glossaryCategoriesRouter } from "./modules/glossary-categories/glossary-categories.routes.js";
import { glossaryRouter } from "./modules/glossary/glossary.routes.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { profileRouter } from "./modules/profile/profile.routes.js";
import { realtimeRouter } from "./modules/realtime/realtime.routes.js";
import { usersRouter } from "./modules/users/users.routes.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/profile", profileRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/glossary", glossaryRouter);
apiRouter.use("/glossary-categories", glossaryCategoriesRouter);
apiRouter.use("/events", eventsRouter);
apiRouter.use("/activities", activitiesRouter);
apiRouter.use("/realtime", realtimeRouter);
