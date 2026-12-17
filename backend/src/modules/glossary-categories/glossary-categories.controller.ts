import type { RequestHandler } from "express";

import type { AuthedHandler } from "../../lib/auth-route.js";
import { glossaryCategoriesService } from "../../container.js";
import { parseGlossaryCategoryName } from "./glossary-categories.validation.js";

export const listGlossaryCategories: RequestHandler = async (_req, res) => {
  const categories = await glossaryCategoriesService.listCategories();

  res.status(200).json({ categories });
};

export const createGlossaryCategory: AuthedHandler = async (req, res) => {
  const name = parseGlossaryCategoryName(req.body);
  const category = await glossaryCategoriesService.createCategory(name);

  res.status(201).json({ category });
};

export const renameGlossaryCategory: AuthedHandler<{ id: string }> = async (req, res) => {
  const name = parseGlossaryCategoryName(req.body);
  const category = await glossaryCategoriesService.renameCategory(req.params.id, name);

  res.status(200).json({ category });
};

export const deleteGlossaryCategory: AuthedHandler<{ id: string }> = async (req, res) => {
  await glossaryCategoriesService.deleteCategory(req.params.id);

  res.status(204).send();
};
