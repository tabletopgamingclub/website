import { AppError } from "../../errors/app-error.js";
import type { CreateActivityData, UpdateActivityData } from "./activity.js";

const TITLE_MIN_LENGTH = 3;
const TITLE_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 1000;
const GLOSSARY_TERMS_MAX = 10;

export function validateActivityTitle(title: string): string | undefined {
  if (title.length === 0) {
    return "El título es obligatorio.";
  }

  if (title.length < TITLE_MIN_LENGTH || title.length > TITLE_MAX_LENGTH) {
    return `El título debe tener entre ${TITLE_MIN_LENGTH} y ${TITLE_MAX_LENGTH} caracteres.`;
  }

  return undefined;
}

export function validateActivityDescription(description: string): string | undefined {
  if (description.length === 0) {
    return "La descripción es obligatoria.";
  }

  if (description.length > DESCRIPTION_MAX_LENGTH) {
    return `La descripción puede tener hasta ${DESCRIPTION_MAX_LENGTH} caracteres.`;
  }

  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseGlossaryTermIds(value: unknown): { value?: string[]; error?: string } {
  if (value === undefined) {
    return {};
  }

  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    return { error: "Los términos del glosario deben ser una lista de identificadores." };
  }

  const ids = [...new Set(value.map((item) => item.trim()).filter((item) => item.length > 0))];

  if (ids.length > GLOSSARY_TERMS_MAX) {
    return { error: `Podés vincular hasta ${GLOSSARY_TERMS_MAX} términos del glosario.` };
  }

  return { value: ids };
}

function parseActivityInput(body: unknown): CreateActivityData {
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

  const titleError = validateActivityTitle(title);
  const descriptionError = validateActivityDescription(description);

  if (titleError) {
    fieldErrors.title = titleError;
  }

  if (descriptionError) {
    fieldErrors.description = descriptionError;
  }

  const glossaryTermIds = parseGlossaryTermIds(body.glossaryTermIds);

  if (glossaryTermIds.error) {
    fieldErrors.glossaryTermIds = glossaryTermIds.error;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos de la actividad inválidos.", fieldErrors);
  }

  return { title, description, glossaryTermIds: glossaryTermIds.value };
}

export function parseCreateActivityInput(body: unknown): CreateActivityData {
  return parseActivityInput(body);
}

export function parseUpdateActivityInput(body: unknown): UpdateActivityData {
  return parseActivityInput(body);
}

export function parseLinkEventInput(body: unknown): string {
  if (!isRecord(body)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "El cuerpo de la solicitud debe ser un objeto JSON.",
    );
  }

  const eventId = typeof body.eventId === "string" ? body.eventId.trim() : "";

  if (eventId.length === 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos del vínculo inválidos.", {
      eventId: "Elegí un evento.",
    });
  }

  return eventId;
}
