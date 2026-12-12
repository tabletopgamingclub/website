import { AppError } from "../../errors/app-error.js";
import { DuplicateGlossarySlugError, DuplicateGlossaryTermError } from "./glossary-term.errors.js";
import type { CreateGlossaryTermInput, GlossaryTerm } from "./glossary-term.js";
import type { GlossaryTermRepository } from "./glossary-term.repository.js";
import { normalizeGlossaryTerm, slugifyGlossaryTerm } from "./glossary.slug.js";

export function createGlossaryService(terms: GlossaryTermRepository) {
  return {
    listTerms(): Promise<GlossaryTerm[]> {
      return terms.list();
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

      if (await terms.findBySlug(slug)) {
        throw new AppError(
          409,
          "SLUG_ALREADY_EXISTS",
          "Ya existe un término con un identificador similar.",
          {
            term: "Ese término genera un enlace que ya está en uso. Probá con otra variante.",
          },
        );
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
          throw new AppError(
            409,
            "SLUG_ALREADY_EXISTS",
            "Ya existe un término con un identificador similar.",
            {
              term: "Ese término genera un enlace que ya está en uso. Probá con otra variante.",
            },
          );
        }

        throw error;
      }
    },
  };
}
