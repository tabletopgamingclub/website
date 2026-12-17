import { Router } from "express";

import { adminRoute, memberRoute } from "../../lib/auth-route.js";
import {
  createGlossaryTerm,
  deleteGlossaryTerm,
  getGlossaryTerm,
  listGlossaryProposals,
  listGlossaryTermOptions,
  listGlossaryTerms,
  proposeGlossaryTerm,
  reviewGlossaryProposal,
  updateGlossaryTerm,
} from "./glossary.controller.js";

export const glossaryRouter = Router();

glossaryRouter.get("/", listGlossaryTerms);
glossaryRouter.get("/options", listGlossaryTermOptions);
glossaryRouter.get("/proposals", ...memberRoute(listGlossaryProposals));
glossaryRouter.post("/proposals", ...memberRoute(proposeGlossaryTerm));
glossaryRouter.patch("/proposals/:id", ...adminRoute(reviewGlossaryProposal));
glossaryRouter.get("/:slug", getGlossaryTerm);
glossaryRouter.post("/", ...adminRoute(createGlossaryTerm));
glossaryRouter.patch("/:id", ...adminRoute(updateGlossaryTerm));
glossaryRouter.delete("/:id", ...adminRoute(deleteGlossaryTerm));
