import { AppError } from "../../errors/app-error.js";
import type {
  CreateGlossaryTermInput,
  GlossaryProposalDecision,
  UpdateGlossaryTermInput,
} from "./glossary-term.js";

const TERM_MAX_LENGTH = 100;
const DEFINITION_MAX_LENGTH = 2000;
const PROPOSAL_DECISIONS: readonly GlossaryProposalDecision[] = ["APPROVED", "REJECTED"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos del término inválidos.", fieldErrors);
  }

  return { term, definition };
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

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos del término inválidos.", fieldErrors);
  }

  if (input.term === undefined && input.definition === undefined) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Debe indicar el término o la definición a actualizar.",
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
