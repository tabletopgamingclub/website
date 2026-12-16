import { z } from "zod";

const TITLE_MIN_LENGTH = 3;
const TITLE_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 1000;
const TITLE_LENGTH_ERROR = `El título debe tener entre ${TITLE_MIN_LENGTH} y ${TITLE_MAX_LENGTH} caracteres.`;

export const activityTitleSchema = z
  .string({ error: "El título es obligatorio." })
  .trim()
  .min(1, { error: "El título es obligatorio." })
  .min(TITLE_MIN_LENGTH, { error: TITLE_LENGTH_ERROR })
  .max(TITLE_MAX_LENGTH, { error: TITLE_LENGTH_ERROR })
  .meta({ description: "Título de la actividad", example: "Partida de Catan" });

export const activityDescriptionSchema = z
  .string({ error: "La descripción es obligatoria." })
  .trim()
  .min(1, { error: "La descripción es obligatoria." })
  .max(DESCRIPTION_MAX_LENGTH, {
    error: `La descripción puede tener hasta ${DESCRIPTION_MAX_LENGTH} caracteres.`,
  })
  .meta({ description: "Descripción de la actividad" });

export const createActivityBodySchema = z
  .object({
    title: activityTitleSchema,
    description: activityDescriptionSchema,
  })
  .meta({ id: "CreateActivityBody", description: "Datos de la actividad a crear" });

export const linkEventBodySchema = z
  .object({
    eventId: z
      .string({ error: "Elegí un evento." })
      .trim()
      .min(1, { error: "Elegí un evento." })
      .meta({ description: "Identificador del evento", example: "evt_123" }),
  })
  .meta({ id: "LinkEventBody", description: "Evento al que vincular la actividad" });
