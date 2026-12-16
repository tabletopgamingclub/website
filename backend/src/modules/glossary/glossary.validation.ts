import { AppError } from "../../errors/app-error.js";
import type { CreateGlossaryTermInput } from "./glossary-term.js";

const TERM_MAX_LENGTH = 100;
const DEFINITION_MAX_LENGTH = 2000;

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
