import "zod-openapi";

import { z } from "zod";

import { AppError } from "../../errors/app-error.js";

z.config(z.locales.es());

const OBJECT_BODY_ERROR = "El cuerpo de la solicitud debe ser un objeto JSON.";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateField<T>(schema: z.ZodType<T>, value: unknown): string | undefined {
  const result = schema.safeParse(value);

  return result.success ? undefined : (result.error.issues[0]?.message ?? "Valor inválido.");
}

export function parseOrThrow<T extends z.ZodType>(
  schema: T,
  input: unknown,
  message: string,
): z.output<T> {
  if (!isRecord(input)) {
    throw new AppError(400, "VALIDATION_ERROR", OBJECT_BODY_ERROR);
  }

  const result = schema.safeParse(input);

  if (result.success) {
    return result.data;
  }

  const fieldErrors: Record<string, string> = {};

  for (const issue of result.error.issues) {
    const path = issue.path
      .filter((segment) => typeof segment === "string" || typeof segment === "number")
      .join(".");

    if (path && !(path in fieldErrors)) {
      fieldErrors[path] = issue.message;
    }
  }

  throw new AppError(
    400,
    "VALIDATION_ERROR",
    message,
    Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
  );
}

export function queryIntegerSchema(
  min: number,
  max: number | undefined,
  error: string,
  defaultValue: number,
) {
  const numberSchema = z.number({ error }).int({ error }).min(min, { error });
  const rangedSchema = max === undefined ? numberSchema : numberSchema.max(max, { error });

  return z
    .preprocess(
      (value) => (typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value),
      rangedSchema,
    )
    .meta({
      description:
        max === undefined
          ? `Entero mayor o igual a ${min}; por defecto ${defaultValue}.`
          : `Entero entre ${min} y ${max}; por defecto ${defaultValue}.`,
      override: { default: defaultValue },
    });
}
