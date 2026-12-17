import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireAuth, requireRole } from "../../container.js";
import {
  createGlossaryTerm,
  deleteGlossaryTerm,
  listGlossaryTerms,
  updateGlossaryTerm,
} from "./glossary.controller.js";

export const glossaryRouter = Router();

glossaryRouter.get("/", listGlossaryTerms);
glossaryRouter.post("/", requireAuth, requireRole(ROLES.admin), createGlossaryTerm);
glossaryRouter.patch("/:id", requireAuth, requireRole(ROLES.admin), updateGlossaryTerm);
glossaryRouter.delete("/:id", requireAuth, requireRole(ROLES.admin), deleteGlossaryTerm);
