import { AppError } from "../../errors/app-error.js";
import type {
  CreateGlossaryTermInput,
  GlossaryProposalDecision,
  UpdateGlossaryTermInput,
} from "./glossary-term.js";

const TERM_MAX_LENGTH = 100;
const DEFINITION_MAX_LENGTH = 2000;
const EXTERNAL_URL_MAX_LENGTH = 500;
const PROPOSAL_DECISIONS: readonly GlossaryProposalDecision[] = ["APPROVED", "REJECTED"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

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

export function parseCreateGlossaryTermInput(body: unknown): CreateGlossaryTermInput {
  if (!isRecord(body)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "El cuerpo de la solicitud debe ser un objeto JSON.",
    );
  }

  const fieldErrors: Record<string, string> = {};
  const term = typeof body.term === "string" ? body.term.trim() : "";
  const definition = typeof body.definition === "string" ? body.definition.trim() : "";
  const externalUrl = parseExternalUrl(body.externalUrl);

  if (term.length === 0) {
    fieldErrors.term = "El término es obligatorio.";
  } else if (term.length > TERM_MAX_LENGTH) {
    fieldErrors.term = `El término puede tener hasta ${TERM_MAX_LENGTH} caracteres.`;
  }

  if (definition.length === 0) {
    fieldErrors.definition = "La definición es obligatoria.";
  } else if (definition.length > DEFINITION_MAX_LENGTH) {
    fieldErrors.definition = `La definición puede tener hasta ${DEFINITION_MAX_LENGTH} caracteres.`;
  }

  if (externalUrl.error) {
    fieldErrors.externalUrl = externalUrl.error;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos del término inválidos.", fieldErrors);
  }

  return { term, definition, externalUrl: externalUrl.value };
}

export function parseUpdateGlossaryTermInput(body: unknown): UpdateGlossaryTermInput {
  if (!isRecord(body)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "El cuerpo de la solicitud debe ser un objeto JSON.",
    );
  }

  const fieldErrors: Record<string, string> = {};
  const input: UpdateGlossaryTermInput = {};

  if (body.term !== undefined) {
    const term = typeof body.term === "string" ? body.term.trim() : "";

    if (term.length === 0) {
      fieldErrors.term = "El término es obligatorio.";
    } else if (term.length > TERM_MAX_LENGTH) {
      fieldErrors.term = `El término puede tener hasta ${TERM_MAX_LENGTH} caracteres.`;
    } else {
      input.term = term;
    }
  }

  if (body.definition !== undefined) {
    const definition = typeof body.definition === "string" ? body.definition.trim() : "";

    if (definition.length === 0) {
      fieldErrors.definition = "La definición es obligatoria.";
    } else if (definition.length > DEFINITION_MAX_LENGTH) {
      fieldErrors.definition = `La definición puede tener hasta ${DEFINITION_MAX_LENGTH} caracteres.`;
    } else {
      input.definition = definition;
    }
  }

  if (body.externalUrl !== undefined) {
    const externalUrl = parseExternalUrl(body.externalUrl);

    if (externalUrl.error) {
      fieldErrors.externalUrl = externalUrl.error;
    } else {
      input.externalUrl = externalUrl.value;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos del término inválidos.", fieldErrors);
  }

  if (
    input.term === undefined &&
    input.definition === undefined &&
    input.externalUrl === undefined
  ) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Debe indicar el término, la definición o el enlace a actualizar.",
    );
  }

  return input;
}

export function parseProposalDecision(body: unknown): GlossaryProposalDecision {
  const status = isRecord(body) ? body.status : undefined;

  if (
    typeof status !== "string" ||
    !PROPOSAL_DECISIONS.includes(status as GlossaryProposalDecision)
  ) {
    throw new AppError(400, "VALIDATION_ERROR", "Estado inválido.", {
      status: `El estado debe ser uno de: ${PROPOSAL_DECISIONS.join(", ")}.`,
    });
  }

  return status as GlossaryProposalDecision;
}
