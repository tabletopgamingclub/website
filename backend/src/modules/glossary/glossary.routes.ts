import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireRole } from "../../container.js";
import { requireAuth } from "../../middlewares/require-auth.js";
import { createGlossaryTerm, listGlossaryTerms } from "./glossary.controller.js";

export const glossaryRouter = Router();

glossaryRouter.get("/", listGlossaryTerms);
glossaryRouter.post("/", requireAuth, requireRole(ROLES.admin), createGlossaryTerm);
