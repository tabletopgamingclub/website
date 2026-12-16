import { AppError } from "../../errors/app-error.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import {
  DuplicateGlossarySlugError,
  DuplicateGlossaryTermError,
  GlossaryTermNotFoundError,
} from "./glossary-term.errors.js";
import type {
  CreateGlossaryTermInput,
  GlossaryTerm,
  UpdateGlossaryTermData,
  UpdateGlossaryTermInput,
} from "./glossary-term.js";
import type { GlossaryTermRepository } from "./glossary-term.repository.js";
import { normalizeGlossaryTerm, slugifyGlossaryTerm } from "./glossary.slug.js";

function termNotFoundError(): AppError {
  return new AppError(404, "TERM_NOT_FOUND", "El término no existe en el glosario.");
}

function slugConflictError(slug: string, owner: GlossaryTerm | null): AppError {
  return new AppError(
    409,
    "SLUG_ALREADY_EXISTS",
    "Ya existe un término con un identificador similar.",
    {
      term: owner
        ? `El enlace #${slug} ya lo usa «${owner.term}». Probá con otro nombre.`
        : "Ese término genera un enlace que ya está en uso. Probá con otra variante.",
    },
  );
}

export function createGlossaryService(terms: GlossaryTermRepository) {
  return {
    listTerms(pagination: PaginationParams): Promise<PaginatedResult<GlossaryTerm>> {
      return terms.list(pagination);
    },

    async createTerm(input: CreateGlossaryTermInput): Promise<GlossaryTerm> {
      const term = input.term.trim().replace(/\s+/g, " ");
      const definition = input.definition.trim();
      const normalizedTerm = normalizeGlossaryTerm(term);
      const slug = slugifyGlossaryTerm(term);

      if (normalizedTerm.length === 0 || slug.length === 0) {
        throw new AppError(
          400,
          "INVALID_TERM",
          "El término debe contener al menos una letra o un número.",
        );
      }

      if (await terms.findByNormalizedTerm(normalizedTerm)) {
        throw new AppError(409, "TERM_ALREADY_EXISTS", "Ese término ya existe en el glosario.", {
          term: "Ese término ya existe en el glosario.",
        });
      }

      const slugOwner = await terms.findBySlug(slug);

      if (slugOwner) {
        throw slugConflictError(slug, slugOwner);
      }

      try {
        return await terms.create({ slug, term, normalizedTerm, definition });
      } catch (error) {
        if (error instanceof DuplicateGlossaryTermError) {
          throw new AppError(409, "TERM_ALREADY_EXISTS", "Ese término ya existe en el glosario.", {
            term: "Ese término ya existe en el glosario.",
          });
        }

        if (error instanceof DuplicateGlossarySlugError) {
          throw slugConflictError(error.slug, await terms.findBySlug(error.slug));
        }

        throw error;
      }
    },

    async updateTerm(id: string, input: UpdateGlossaryTermInput): Promise<GlossaryTerm> {
      const existing = await terms.findById(id);

      if (!existing) {
        throw termNotFoundError();
      }

      const data: UpdateGlossaryTermData = {};

      if (input.term !== undefined) {
        const term = input.term.trim().replace(/\s+/g, " ");
        const normalizedTerm = normalizeGlossaryTerm(term);
        const slug = slugifyGlossaryTerm(term);

        if (normalizedTerm.length === 0 || slug.length === 0) {
          throw new AppError(
            400,
            "INVALID_TERM",
            "El término debe contener al menos una letra o un número.",
          );
        }

        const duplicate = await terms.findByNormalizedTerm(normalizedTerm);

        if (duplicate && duplicate.id !== id) {
          throw new AppError(409, "TERM_ALREADY_EXISTS", "Ese término ya existe en el glosario.", {
            term: "Ese término ya existe en el glosario.",
          });
        }

        if (slug !== existing.slug) {
          const slugOwner = await terms.findBySlug(slug);

          if (slugOwner) {
            throw slugConflictError(slug, slugOwner);
          }
        }

        data.term = term;
        data.normalizedTerm = normalizedTerm;
        data.slug = slug;
      }

      if (input.definition !== undefined) {
        data.definition = input.definition.trim();
      }

      try {
        return await terms.update(id, data);
      } catch (error) {
        if (error instanceof GlossaryTermNotFoundError) {
          throw termNotFoundError();
        }

        if (error instanceof DuplicateGlossaryTermError) {
          throw new AppError(409, "TERM_ALREADY_EXISTS", "Ese término ya existe en el glosario.", {
            term: "Ese término ya existe en el glosario.",
          });
        }

        if (error instanceof DuplicateGlossarySlugError) {
          throw slugConflictError(error.slug, await terms.findBySlug(error.slug));
        }

        throw error;
      }
    },

    async deleteTerm(id: string): Promise<void> {
      const existing = await terms.findById(id);

      if (!existing) {
        throw termNotFoundError();
      }

      try {
        await terms.delete(id);
      } catch (error) {
        if (error instanceof GlossaryTermNotFoundError) {
          throw termNotFoundError();
        }

        throw error;
      }
    },
  };
}
