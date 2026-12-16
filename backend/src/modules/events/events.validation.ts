import { parseOrThrow } from "../../lib/validation/zod.js";
import type { CreateEventInput, EventListScope } from "./event.js";
import { createEventBodySchema, eventListScopeQuerySchema } from "./events.schemas.js";

export function parseCreateEventInput(body: unknown): CreateEventInput {
  return parseOrThrow(createEventBodySchema, body, "Datos del evento inválidos.");
}

export function parseEventListScope(value: unknown): EventListScope {
  return parseOrThrow(
    eventListScopeQuerySchema,
    { scope: value },
    "Parámetro de búsqueda inválido.",
  ).scope;
}
