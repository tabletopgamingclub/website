import { Router } from "express";

import { ROLES } from "../../lib/roles.js";
import { requireAuth, requireRole } from "../../container.js";
import {
  createGlossaryCategory,
  deleteGlossaryCategory,
  listGlossaryCategories,
  renameGlossaryCategory,
} from "./glossary-categories.controller.js";

export const glossaryCategoriesRouter = Router();

glossaryCategoriesRouter.get("/", listGlossaryCategories);
glossaryCategoriesRouter.use(requireAuth, requireRole(ROLES.admin));
glossaryCategoriesRouter.post("/", createGlossaryCategory);
glossaryCategoriesRouter.patch("/:id", renameGlossaryCategory);
glossaryCategoriesRouter.delete("/:id", deleteGlossaryCategory);
