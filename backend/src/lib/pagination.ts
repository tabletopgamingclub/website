import type { Request } from "express";
import { z } from "zod";

import { parseOrThrow, queryIntegerSchema } from "./validation/zod.js";

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

export interface PaginationParams {
  limit: number;
  offset: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
}

export interface PaginationMeta extends PaginationParams {
  total: number;
  hasMore: boolean;
}

export const paginationQuerySchema = z
  .object({
    limit: queryIntegerSchema(
      1,
      MAX_PAGE_LIMIT,
      `El límite debe ser un entero entre 1 y ${MAX_PAGE_LIMIT}.`,
      DEFAULT_PAGE_LIMIT,
    )
      .optional()
      .default(DEFAULT_PAGE_LIMIT)
      .meta({
        description: `Cantidad de resultados por página; por defecto ${DEFAULT_PAGE_LIMIT}.`,
      }),
    offset: queryIntegerSchema(
      0,
      undefined,
      "El desplazamiento debe ser un entero mayor o igual a 0.",
      0,
    )
      .optional()
      .default(0)
      .meta({ description: "Cantidad de resultados a omitir; por defecto 0." }),
  })
  .meta({ id: "PaginationQuery", description: "Parámetros de paginación de los listados" });

export function parsePaginationQuery(query: Request["query"]): PaginationParams {
  return parseOrThrow(paginationQuerySchema, query, "Los parámetros de paginación son inválidos.");
}

export function toPaginationMeta(pagination: PaginationParams, total: number): PaginationMeta {
  return {
    limit: pagination.limit,
    offset: pagination.offset,
    total,
    hasMore: pagination.offset + pagination.limit < total,
  };
}
