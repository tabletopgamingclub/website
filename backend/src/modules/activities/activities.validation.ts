import { parseOrThrow } from "../../lib/validation/zod.js";
import type { CreateActivityData } from "./activity.js";
import { createActivityBodySchema, linkEventBodySchema } from "./activities.schemas.js";

export function parseCreateActivityInput(body: unknown): CreateActivityData {
  return parseOrThrow(createActivityBodySchema, body, "Datos de la actividad inválidos.");
}

export function parseLinkEventInput(body: unknown): string {
  return parseOrThrow(linkEventBodySchema, body, "Datos del vínculo inválidos.").eventId;
}
