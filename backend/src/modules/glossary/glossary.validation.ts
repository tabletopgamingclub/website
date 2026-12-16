import { AppError } from "../../errors/app-error.js";
import { parseOrThrow } from "../../lib/validation/zod.js";
import type { CreateGlossaryTermInput, UpdateGlossaryTermInput } from "./glossary-term.js";
import { createGlossaryTermBodySchema, updateGlossaryTermBodySchema } from "./glossary.schemas.js";

export function parseCreateGlossaryTermInput(body: unknown): CreateGlossaryTermInput {
  return parseOrThrow(createGlossaryTermBodySchema, body, "Datos del término inválidos.");
}

export function parseUpdateGlossaryTermInput(body: unknown): UpdateGlossaryTermInput {
  const input = parseOrThrow(updateGlossaryTermBodySchema, body, "Datos del término inválidos.");

  if (input.term === undefined && input.definition === undefined) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Debe indicar el término o la definición a actualizar.",
    );
  }

  return input;
}
