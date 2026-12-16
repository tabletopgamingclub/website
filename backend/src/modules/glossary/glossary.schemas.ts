import { z } from "zod";

const TERM_MAX_LENGTH = 100;
const DEFINITION_MAX_LENGTH = 2000;

export const termSchema = z
  .string({ error: "El término es obligatorio." })
  .trim()
  .min(1, { error: "El término es obligatorio." })
  .max(TERM_MAX_LENGTH, { error: `El término puede tener hasta ${TERM_MAX_LENGTH} caracteres.` })
  .meta({ description: "Término del glosario", example: "Catan" });

export const definitionSchema = z
  .string({ error: "La definición es obligatoria." })
  .trim()
  .min(1, { error: "La definición es obligatoria." })
  .max(DEFINITION_MAX_LENGTH, {
    error: `La definición puede tener hasta ${DEFINITION_MAX_LENGTH} caracteres.`,
  })
  .meta({ description: "Definición del término", example: "Juego de estrategia y comercio." });

export const createGlossaryTermBodySchema = z
  .object({ term: termSchema, definition: definitionSchema })
  .meta({ id: "CreateGlossaryTermBody", description: "Término nuevo del glosario" });

export const updateGlossaryTermBodySchema = z
  .object({ term: termSchema.optional(), definition: definitionSchema.optional() })
  .meta({
    id: "UpdateGlossaryTermBody",
    description: "Indicar al menos uno de los dos campos: term o definition",
  });
