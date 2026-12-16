import { z } from "zod";

const DURATION_ERROR = "La duración debe ser un número entero entre 1 y 365 días.";

export const applyPenaltyBodySchema = z
  .object({
    reason: z
      .string({ error: "El motivo de la sanción es obligatorio." })
      .trim()
      .min(1, { error: "El motivo de la sanción es obligatorio." })
      .meta({ description: "Motivo de la sanción", example: "Uso indebido del club" }),
    durationDays: z.coerce
      .number({ error: DURATION_ERROR })
      .int({ error: DURATION_ERROR })
      .min(1, { error: DURATION_ERROR })
      .max(365, { error: DURATION_ERROR })
      .meta({ description: "Duración de la sanción en días", example: 7 }),
  })
  .meta({ id: "ApplyPenaltyBody", description: "Datos de la sanción a aplicar" });
