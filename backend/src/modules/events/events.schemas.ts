import { z } from "zod";

import { paginationQuerySchema } from "../../lib/pagination.js";

const TITLE_MAX_LENGTH = 120;
const DESCRIPTION_MAX_LENGTH = 1000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DATE_ERROR = "La fecha es obligatoria y debe ser válida.";
const SCOPE_ERROR = "El alcance debe ser uno de: upcoming, all.";

const titleSchema = z
  .string({ error: "El título es obligatorio." })
  .trim()
  .min(1, { error: "El título es obligatorio." })
  .max(TITLE_MAX_LENGTH, { error: `El título puede tener hasta ${TITLE_MAX_LENGTH} caracteres.` })
  .meta({ description: "Título del evento", example: "Torneo de Catan" });

const descriptionSchema = z
  .string({ error: "La descripción puede tener hasta 1000 caracteres." })
  .trim()
  .max(DESCRIPTION_MAX_LENGTH, {
    error: `La descripción puede tener hasta ${DESCRIPTION_MAX_LENGTH} caracteres.`,
  })
  .meta({ description: "Descripción opcional del evento" });

const dateSchema = z
  .string({ error: DATE_ERROR })
  .regex(DATE_PATTERN, { error: DATE_ERROR })
  .refine(
    (value) => {
      const date = new Date(`${value}T00:00:00.000Z`);

      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    },
    { error: DATE_ERROR },
  )
  .meta({
    format: "date",
    description: "Fecha del evento en formato YYYY-MM-DD",
    example: "2026-12-20",
  });

export const scopeSchema = z.enum(["upcoming", "all"], { error: SCOPE_ERROR }).meta({
  description: "Eventos próximos o todos los eventos",
  example: "upcoming",
});

export const createEventBodySchema = z
  .object({
    title: titleSchema,
    description: descriptionSchema.optional(),
    date: dateSchema,
  })
  .transform((input) => ({
    title: input.title,
    description: input.description ? input.description : null,
    date: new Date(`${input.date}T00:00:00.000Z`),
  }))
  .meta({ id: "CreateEventBody", description: "Datos del evento a crear" });

export const eventListScopeQuerySchema = z
  .object({
    scope: scopeSchema.optional().default("upcoming"),
  })
  .meta({ id: "EventListScopeQuery" });

export const listEventsQuerySchema = z
  .object({
    scope: scopeSchema.optional().default("upcoming"),
    ...paginationQuerySchema.shape,
  })
  .meta({ id: "ListEventsQuery" });
