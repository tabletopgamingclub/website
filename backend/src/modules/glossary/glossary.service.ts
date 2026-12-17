import { AppError } from "../../errors/app-error.js";
import type { PaginatedResult, PaginationParams } from "../../lib/pagination.js";
import { ROLES } from "../../lib/roles.js";
import type { UserRepository } from "../users/user.repository.js";
import {
  DuplicateGlossarySlugError,
  DuplicateGlossaryTermError,
  GlossaryCategoryNotFoundError,
  GlossaryTermNotFoundError,
} from "./glossary-term.errors.js";
import type {
  CreateGlossaryTermInput,
  GlossaryProposalDecision,
  GlossaryTerm,
  GlossaryTermOption,
  GlossaryTermSearch,
  GlossaryTermStatus,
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

function categoryNotFoundError(): AppError {
  return new AppError(400, "VALIDATION_ERROR", "Datos del término inválidos.", {
    categoryId: "La categoría elegida no existe.",
  });
}

function duplicateTermError(existing: GlossaryTerm): AppError {
  if (existing.status === "PENDING") {
    return new AppError(
      409,
      "TERM_ALREADY_PROPOSED",
      "Ese término ya fue propuesto y está esperando revisión.",
      { term: "Ese término ya fue propuesto y está esperando revisión." },
    );
  }

  return new AppError(409, "TERM_ALREADY_EXISTS", "Ese término ya existe en el glosario.", {
    term: "Ese término ya existe en el glosario.",
  });
}

export function createGlossaryService(
  terms: GlossaryTermRepository,
  users: Pick<UserRepository, "findRoleById">,
) {
  async function insertTerm(
    input: CreateGlossaryTermInput,
    status: GlossaryTermStatus,
    proposedById?: string,
  ): Promise<GlossaryTerm> {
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

    const existing = await terms.findByNormalizedTerm(normalizedTerm);

    if (existing) {
      throw duplicateTermError(existing);
    }

    const slugOwner = await terms.findBySlug(slug);

    if (slugOwner) {
      throw slugConflictError(slug, slugOwner);
    }

    try {
      return await terms.create({
        slug,
        term,
        normalizedTerm,
        definition,
        externalUrl: input.externalUrl,
        categoryId: input.categoryId,
        status,
        proposedById,
      });
    } catch (error) {
      if (error instanceof DuplicateGlossaryTermError) {
        const duplicate = await terms.findByNormalizedTerm(normalizedTerm);

        throw duplicate
          ? duplicateTermError(duplicate)
          : new AppError(409, "TERM_ALREADY_EXISTS", "Ese término ya existe en el glosario.", {
              term: "Ese término ya existe en el glosario.",
            });
      }

      if (error instanceof GlossaryCategoryNotFoundError) {
        throw categoryNotFoundError();
      }

      if (error instanceof DuplicateGlossarySlugError) {
        throw slugConflictError(error.slug, await terms.findBySlug(error.slug));
      }

      throw error;
    }
  }

  return {
    listTerms(
      pagination: PaginationParams,
      search: GlossaryTermSearch = {},
    ): Promise<PaginatedResult<GlossaryTerm>> {
      return terms.list({ ...search, status: "APPROVED" }, pagination);
    },

    listTermOptions(): Promise<GlossaryTermOption[]> {
      return terms.listApprovedOptions();
    },

    async getTermBySlug(slug: string): Promise<GlossaryTerm> {
      const term = await terms.findApprovedBySlug(slug);

      if (!term) {
        throw termNotFoundError();
      }

      return term;
    },

    createTerm(input: CreateGlossaryTermInput): Promise<GlossaryTerm> {
      return insertTerm(input, "APPROVED");
    },

    proposeTerm(userId: string, input: CreateGlossaryTermInput): Promise<GlossaryTerm> {
      return insertTerm(input, "PENDING", userId);
    },

    async listProposals(
      userId: string,
      pagination: PaginationParams,
    ): Promise<PaginatedResult<GlossaryTerm>> {
      const role = await users.findRoleById(userId);

      return terms.list(
        { status: "PENDING", proposedById: role === ROLES.admin ? undefined : userId },
        pagination,
      );
    },

    async reviewProposal(
      id: string,
      decision: GlossaryProposalDecision,
    ): Promise<GlossaryTerm | null> {
      const existing = await terms.findById(id);

      if (!existing) {
        throw termNotFoundError();
      }

      if (existing.status !== "PENDING") {
        throw new AppError(409, "TERM_NOT_PENDING", "El término ya forma parte del glosario.");
      }

      try {
        if (decision === "REJECTED") {
          await terms.delete(id);

          return null;
        }

        return await terms.update(id, { status: "APPROVED" });
      } catch (error) {
        if (error instanceof GlossaryTermNotFoundError) {
          throw termNotFoundError();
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
          throw duplicateTermError(duplicate);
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

      if (input.externalUrl !== undefined) {
        data.externalUrl = input.externalUrl;
      }

      if (input.categoryId !== undefined) {
        data.categoryId = input.categoryId;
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

        if (error instanceof GlossaryCategoryNotFoundError) {
          throw categoryNotFoundError();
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
