import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireAuth, requireRole } from "../../container.js";
import {
  createGlossaryTerm,
  deleteGlossaryTerm,
  getGlossaryTerm,
  listGlossaryProposals,
  listGlossaryTerms,
  proposeGlossaryTerm,
  reviewGlossaryProposal,
  updateGlossaryTerm,
} from "./glossary.controller.js";

export const glossaryRouter = Router();

glossaryRouter.get("/", listGlossaryTerms);
glossaryRouter.get("/proposals", requireAuth, listGlossaryProposals);
glossaryRouter.post("/proposals", requireAuth, proposeGlossaryTerm);
glossaryRouter.get("/:slug", getGlossaryTerm);
glossaryRouter.post("/", requireAuth, requireRole(ROLES.admin), createGlossaryTerm);
glossaryRouter.patch(
  "/:id/approval",
  requireAuth,
  requireRole(ROLES.admin),
  reviewGlossaryProposal,
);
glossaryRouter.patch("/:id", requireAuth, requireRole(ROLES.admin), updateGlossaryTerm);
glossaryRouter.delete("/:id", requireAuth, requireRole(ROLES.admin), deleteGlossaryTerm);
