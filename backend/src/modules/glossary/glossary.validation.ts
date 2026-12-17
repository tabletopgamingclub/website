import { parseJsonObject, throwValidationError } from "../../lib/validation.js";
import type {
  CreateGlossaryTermInput,
  GlossaryProposalDecision,
  GlossaryTermSearch,
  GlossaryTermStatus,
  UpdateGlossaryTermInput,
} from "./glossary-term.js";
import { slugifyGlossaryTerm } from "./glossary.slug.js";

const TERM_MAX_LENGTH = 100;
const DEFINITION_MAX_LENGTH = 2000;
const EXTERNAL_URL_MAX_LENGTH = 500;
const SEARCH_MAX_LENGTH = 100;
const PROPOSAL_DECISIONS: readonly GlossaryProposalDecision[] = ["APPROVED", "REJECTED"];
const PROPOSAL_STATUSES: readonly GlossaryTermStatus[] = ["PENDING", "APPROVED", "REJECTED"];

function parseExternalUrl(value: unknown): { value: string | null; error?: string } {
  if (value === undefined || value === null) {
    return { value: null };
  }

  if (typeof value !== "string") {
    return { value: null, error: "El enlace debe ser un texto." };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { value: null };
  }

  if (trimmed.length > EXTERNAL_URL_MAX_LENGTH) {
    return {
      value: null,
      error: `El enlace puede tener hasta ${EXTERNAL_URL_MAX_LENGTH} caracteres.`,
    };
  }

  try {
    const url = new URL(trimmed);

    if (url.protocol === "http:" || url.protocol === "https:") {
      return { value: url.toString() };
    }
  } catch {
    return { value: null, error: "Ingresá un enlace válido que empiece con http:// o https://." };
  }

  return { value: null, error: "Ingresá un enlace válido que empiece con http:// o https://." };
}

function parseCategoryId(value: unknown): { value: string | null; error?: string } {
  if (value === undefined || value === null) {
    return { value: null };
  }

  if (typeof value !== "string") {
    return { value: null, error: "La categoría elegida no es válida." };
  }

  const trimmed = value.trim();

  return { value: trimmed.length > 0 ? trimmed : null };
}

function validateTerm(term: string): string | undefined {
  if (term.length === 0) {
    return "El término es obligatorio.";
  }

  if (term.length > TERM_MAX_LENGTH) {
    return `El término puede tener hasta ${TERM_MAX_LENGTH} caracteres.`;
  }

  if (slugifyGlossaryTerm(term).length === 0) {
    return "El término debe contener al menos una letra o un número.";
  }

  return undefined;
}

function validateDefinition(definition: string): string | undefined {
  if (definition.length === 0) {
    return "La definición es obligatoria.";
  }

  if (definition.length > DEFINITION_MAX_LENGTH) {
    return `La definición puede tener hasta ${DEFINITION_MAX_LENGTH} caracteres.`;
  }

  return undefined;
}

export function parseCreateGlossaryTermInput(body: unknown): CreateGlossaryTermInput {
  const record = parseJsonObject(body);
  const fieldErrors: Record<string, string> = {};
  const term = typeof record.term === "string" ? record.term.trim() : "";
  const definition = typeof record.definition === "string" ? record.definition.trim() : "";
  const externalUrl = parseExternalUrl(record.externalUrl);
  const categoryId = parseCategoryId(record.categoryId);

  const termError = validateTerm(term);
  const definitionError = validateDefinition(definition);

  if (termError) {
    fieldErrors.term = termError;
  }

  if (definitionError) {
    fieldErrors.definition = definitionError;
  }

  if (externalUrl.error) {
    fieldErrors.externalUrl = externalUrl.error;
  }

  if (categoryId.error) {
    fieldErrors.categoryId = categoryId.error;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throwValidationError("Datos del término inválidos.", fieldErrors);
  }

  return {
    term,
    definition,
    externalUrl: externalUrl.value,
    categoryId: categoryId.value,
  };
}

export function parseUpdateGlossaryTermInput(body: unknown): UpdateGlossaryTermInput {
  const record = parseJsonObject(body);
  const fieldErrors: Record<string, string> = {};
  const input: UpdateGlossaryTermInput = {};

  if (record.term !== undefined) {
    const term = typeof record.term === "string" ? record.term.trim() : "";
    const termError = validateTerm(term);

    if (termError) {
      fieldErrors.term = termError;
    } else {
      input.term = term;
    }
  }

  if (record.definition !== undefined) {
    const definition = typeof record.definition === "string" ? record.definition.trim() : "";
    const definitionError = validateDefinition(definition);

    if (definitionError) {
      fieldErrors.definition = definitionError;
    } else {
      input.definition = definition;
    }
  }

  if (record.externalUrl !== undefined) {
    const externalUrl = parseExternalUrl(record.externalUrl);

    if (externalUrl.error) {
      fieldErrors.externalUrl = externalUrl.error;
    } else {
      input.externalUrl = externalUrl.value;
    }
  }

  if (record.categoryId !== undefined) {
    const categoryId = parseCategoryId(record.categoryId);

    if (categoryId.error) {
      fieldErrors.categoryId = categoryId.error;
    } else {
      input.categoryId = categoryId.value;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throwValidationError("Datos del término inválidos.", fieldErrors);
  }

  if (Object.keys(input).length === 0) {
    throwValidationError(
      "Debe indicar el término, la definición, el enlace o la categoría a actualizar.",
      {},
    );
  }

  return input;
}

export function parseProposalStatus(body: unknown): GlossaryProposalDecision {
  const record = parseJsonObject(body);
  const status = record.status;

  if (
    typeof status !== "string" ||
    !PROPOSAL_DECISIONS.includes(status as GlossaryProposalDecision)
  ) {
    throwValidationError("Estado inválido.", {
      status: `El estado debe ser uno de: ${PROPOSAL_DECISIONS.join(", ")}.`,
    });
  }

  return status as GlossaryProposalDecision;
}

export function parseProposalStatusQuery(value: unknown): GlossaryTermStatus {
  if (value === undefined) {
    return "PENDING";
  }

  if (typeof value === "string" && PROPOSAL_STATUSES.includes(value as GlossaryTermStatus)) {
    return value as GlossaryTermStatus;
  }

  throwValidationError("Parámetro de búsqueda inválido.", {
    status: `El estado debe ser uno de: ${PROPOSAL_STATUSES.join(", ")}.`,
  });
}

function parseOptionalQueryString(value: unknown, field: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    throwValidationError("Parámetro de búsqueda inválido.", {
      [field]: "El valor debe ser un texto.",
    });
  }

  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : undefined;
}

export function parseGlossaryTermSearch(query: Record<string, unknown>): GlossaryTermSearch {
  const search = parseOptionalQueryString(query.q, "q");
  const categorySlug = parseOptionalQueryString(query.category, "category");

  if (search && search.length > SEARCH_MAX_LENGTH) {
    throwValidationError("Parámetro de búsqueda inválido.", {
      q: `La búsqueda puede tener hasta ${SEARCH_MAX_LENGTH} caracteres.`,
    });
  }

  return { search, categorySlug };
}
