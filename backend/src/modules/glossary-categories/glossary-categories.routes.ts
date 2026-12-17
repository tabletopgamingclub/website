import { Router } from "express";

import { adminRoute } from "../../lib/auth-route.js";
import {
  createGlossaryCategory,
  deleteGlossaryCategory,
  listGlossaryCategories,
  renameGlossaryCategory,
} from "./glossary-categories.controller.js";

export const glossaryCategoriesRouter = Router();

glossaryCategoriesRouter.get("/", listGlossaryCategories);
glossaryCategoriesRouter.post("/", ...adminRoute(createGlossaryCategory));
glossaryCategoriesRouter.patch("/:id", ...adminRoute(renameGlossaryCategory));
glossaryCategoriesRouter.delete("/:id", ...adminRoute(deleteGlossaryCategory));
