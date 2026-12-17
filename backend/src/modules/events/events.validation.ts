import { AppError } from "../../errors/app-error.js";
import type {
  CreateEventInput,
  EventDateRange,
  EventListScope,
  UpdateEventInput,
} from "./event.js";

const TITLE_MAX_LENGTH = 120;
const DESCRIPTION_MAX_LENGTH = 1000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_PATTERN = /^([12]\d{3})-(0[1-9]|1[0-2])$/;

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

function parseEventBody(body: unknown): Record<string, unknown> {
  if (!isRecord(body)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "El cuerpo de la solicitud debe ser un objeto JSON.",
    );
  }

  return body;
}

function parseTitleField(value: unknown): { value: string; error?: string } {
  const title = typeof value === "string" ? value.trim() : "";

  return { value: title, error: validateTitle(title) };
}

function parseDescriptionField(value: unknown): { value: string | null; error?: string } {
  if (value === undefined || value === null) {
    return { value: null };
  }

  if (typeof value !== "string") {
    return { value: null, error: "La descripción debe ser un texto." };
  }

  const description = value.trim();

  return {
    value: description.length > 0 ? description : null,
    error: validateDescription(description),
  };
}

export function parseCreateEventInput(body: unknown): CreateEventInput {
  const record = parseEventBody(body);
  const fieldErrors: Record<string, string> = {};
  const title = parseTitleField(record.title);
  const description = parseDescriptionField(record.description);
  const date = parseEventDate(record.date);

  if (title.error) {
    fieldErrors.title = title.error;
  }

  if (description.error) {
    fieldErrors.description = description.error;
  }

  if (!date) {
    fieldErrors.date = "La fecha es obligatoria y debe ser válida.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos del evento inválidos.", fieldErrors);
  }

  return { title: title.value, description: description.value, date: date as Date };
}

export function parseUpdateEventInput(body: unknown): UpdateEventInput {
  const record = parseEventBody(body);
  const hasEditableField = ["title", "description", "date"].some((field) => field in record);

  if (!hasEditableField) {
    throw new AppError(400, "VALIDATION_ERROR", "Debe indicar al menos un campo para actualizar.");
  }

  const fieldErrors: Record<string, string> = {};
  const input: UpdateEventInput = {};

  if ("title" in record) {
    const title = parseTitleField(record.title);

    if (title.error) {
      fieldErrors.title = title.error;
    } else {
      input.title = title.value;
    }
  }

  if ("description" in record) {
    const description = parseDescriptionField(record.description);

    if (description.error) {
      fieldErrors.description = description.error;
    } else {
      input.description = description.value;
    }
  }

  if ("date" in record) {
    const date = parseEventDate(record.date);

    if (!date) {
      fieldErrors.date = "La fecha debe ser válida.";
    } else {
      input.date = date;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos del evento inválidos.", fieldErrors);
  }

  return input;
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

export function parseEventMonth(value: unknown): EventDateRange | undefined {
  if (value === undefined) {
    return undefined;
  }

  const match = typeof value === "string" ? MONTH_PATTERN.exec(value) : null;

  if (!match) {
    throw new AppError(400, "VALIDATION_ERROR", "Parámetro de búsqueda inválido.", {
      month: "El mes debe tener el formato AAAA-MM.",
    });
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;

  return {
    from: new Date(Date.UTC(year, monthIndex, 1)),
    to: new Date(Date.UTC(year, monthIndex + 1, 1)),
  };
}
