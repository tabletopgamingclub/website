import { AppError } from "../../errors/app-error.js";
import type { CreateEventInput, EventListScope } from "./event.js";

const TITLE_MAX_LENGTH = 120;
const DESCRIPTION_MAX_LENGTH = 1000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function validateTitle(title: string): string | undefined {
  if (title.length === 0) {
    return "El título es obligatorio.";
  }

  if (title.length > TITLE_MAX_LENGTH) {
    return `El título puede tener hasta ${TITLE_MAX_LENGTH} caracteres.`;
  }

  return undefined;
}

export function validateDescription(description: string): string | undefined {
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    return `La descripción puede tener hasta ${DESCRIPTION_MAX_LENGTH} caracteres.`;
  }

  return undefined;
}

function parseEventDate(value: unknown): Date | undefined {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) {
    return undefined;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return undefined;
  }

  return date;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseCreateEventInput(body: unknown): CreateEventInput {
  if (!isRecord(body)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "El cuerpo de la solicitud debe ser un objeto JSON.",
    );
  }

  const fieldErrors: Record<string, string> = {};
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const date = parseEventDate(body.date);

  const titleError = validateTitle(title);
  const descriptionError = validateDescription(description);

  if (titleError) {
    fieldErrors.title = titleError;
  }

  if (descriptionError) {
    fieldErrors.description = descriptionError;
  }

  if (!date) {
    fieldErrors.date = "La fecha es obligatoria y debe ser válida.";
  }

  if (Object.keys(fieldErrors).length > 0 || !date) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos del evento inválidos.", fieldErrors);
  }

  return { title, description: description.length > 0 ? description : null, date };
}

const EVENT_LIST_SCOPES: readonly EventListScope[] = ["upcoming", "all"];

export function parseEventListScope(value: unknown): EventListScope {
  if (value === undefined) {
    return "upcoming";
  }

  if (typeof value === "string" && EVENT_LIST_SCOPES.includes(value as EventListScope)) {
    return value as EventListScope;
  }

  throw new AppError(400, "VALIDATION_ERROR", "Parámetro de búsqueda inválido.", {
    scope: `El alcance debe ser uno de: ${EVENT_LIST_SCOPES.join(", ")}.`,
  });
}
