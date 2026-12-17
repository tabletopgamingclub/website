import { AppError } from "../../errors/app-error.js";
import type { CreateActivityData, UpdateActivityData } from "./activity.js";

const TITLE_MIN_LENGTH = 3;
const TITLE_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 1000;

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

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos de la actividad inválidos.", fieldErrors);
  }

  return { title, description };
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
