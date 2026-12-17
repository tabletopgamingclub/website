import { AppError } from "../../errors/app-error.js";
import { slugifyGlossaryTerm } from "../glossary/glossary.slug.js";
import { DuplicateGlossaryCategoryError } from "./glossary-category.errors.js";
import type { GlossaryCategory, GlossaryCategoryData } from "./glossary-category.js";
import type { GlossaryCategoryRepository } from "./glossary-category.repository.js";

function categoryNotFoundError(): AppError {
  return new AppError(404, "CATEGORY_NOT_FOUND", "La categoría no existe.");
}

function duplicateCategoryError(): AppError {
  return new AppError(409, "CATEGORY_ALREADY_EXISTS", "Ya existe una categoría con ese nombre.", {
    name: "Ya existe una categoría con ese nombre.",
  });
}

export function createGlossaryCategoriesService(categories: GlossaryCategoryRepository) {
  async function toCategoryData(name: string, currentId?: string): Promise<GlossaryCategoryData> {
    const slug = slugifyGlossaryTerm(name);

    if (slug.length === 0) {
      throw new AppError(400, "VALIDATION_ERROR", "Datos de la categoría inválidos.", {
        name: "El nombre debe contener al menos una letra o un número.",
      });
    }

    const existing = await categories.findBySlug(slug);

    if (existing && existing.id !== currentId) {
      throw duplicateCategoryError();
    }

    return { name, slug };
  }

  return {
    listCategories(): Promise<GlossaryCategory[]> {
      return categories.list();
    },

    async createCategory(name: string): Promise<GlossaryCategory> {
      const data = await toCategoryData(name);

      try {
        return await categories.create(data);
      } catch (error) {
        if (error instanceof DuplicateGlossaryCategoryError) {
          throw duplicateCategoryError();
        }

        throw error;
      }
    },

    async renameCategory(id: string, name: string): Promise<GlossaryCategory> {
      const data = await toCategoryData(name, id);

      try {
        const category = await categories.update(id, data);

        if (!category) {
          throw categoryNotFoundError();
        }

        return category;
      } catch (error) {
        if (error instanceof DuplicateGlossaryCategoryError) {
          throw duplicateCategoryError();
        }

        throw error;
      }
    },

    async deleteCategory(id: string): Promise<void> {
      if (!(await categories.delete(id))) {
        throw categoryNotFoundError();
      }
    },
  };
}
