import { parseJsonObject, throwValidationError } from "../../lib/validation.js";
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

export function parseCreateActivityInput(body: unknown): CreateActivityData {
  const record = parseJsonObject(body);
  const fieldErrors: Record<string, string> = {};
  const title = typeof record.title === "string" ? record.title.trim() : "";
  const description = typeof record.description === "string" ? record.description.trim() : "";

  const titleError = validateActivityTitle(title);
  const descriptionError = validateActivityDescription(description);

  if (titleError) {
    fieldErrors.title = titleError;
  }

  if (descriptionError) {
    fieldErrors.description = descriptionError;
  }

  const glossaryTermIds = parseGlossaryTermIds(record.glossaryTermIds);

  if (glossaryTermIds.error) {
    fieldErrors.glossaryTermIds = glossaryTermIds.error;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throwValidationError("Datos de la actividad inválidos.", fieldErrors);
  }

  return { title, description, glossaryTermIds: glossaryTermIds.value };
}

export function parseUpdateActivityInput(body: unknown): UpdateActivityData {
  const record = parseJsonObject(body);
  const fieldErrors: Record<string, string> = {};
  const input: UpdateActivityData = {};

  if (record.title !== undefined) {
    const title = typeof record.title === "string" ? record.title.trim() : "";
    const titleError = validateActivityTitle(title);

    if (titleError) {
      fieldErrors.title = titleError;
    } else {
      input.title = title;
    }
  }

  if (record.description !== undefined) {
    const description = typeof record.description === "string" ? record.description.trim() : "";
    const descriptionError = validateActivityDescription(description);

    if (descriptionError) {
      fieldErrors.description = descriptionError;
    } else {
      input.description = description;
    }
  }

  if (record.glossaryTermIds !== undefined) {
    const glossaryTermIds = parseGlossaryTermIds(record.glossaryTermIds);

    if (glossaryTermIds.error) {
      fieldErrors.glossaryTermIds = glossaryTermIds.error;
    } else {
      input.glossaryTermIds = glossaryTermIds.value;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throwValidationError("Datos de la actividad inválidos.", fieldErrors);
  }

  if (Object.keys(input).length === 0) {
    throwValidationError("Debe indicar al menos un campo para actualizar.", {});
  }

  return input;
}

export function parseLinkEventInput(body: unknown): string {
  const record = parseJsonObject(body);
  const eventId = typeof record.eventId === "string" ? record.eventId.trim() : "";

  if (eventId.length === 0) {
    throwValidationError("Datos del vínculo inválidos.", {
      eventId: "Elegí un evento.",
    });
  }

  return eventId;
}
