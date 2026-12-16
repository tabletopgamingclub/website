import type { Request } from "express";

import { AppError } from "../errors/app-error.js";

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

function parseNonNegativeInteger(value: string): number | undefined {
  if (!/^\d+$/.test(value)) {
    return undefined;
  }

  const parsed = Number(value);

  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

interface QueryValue {
  present: boolean;
  raw?: string;
}

function parseQueryValue(value: unknown): QueryValue {
  if (value === undefined) {
    return { present: false };
  }

  if (typeof value === "string") {
    return { present: true, raw: value };
  }

  return { present: true };
}

function parseLimitValue(value: QueryValue): number {
  if (!value.present) {
    return DEFAULT_PAGE_LIMIT;
  }

  return value.raw === undefined ? Number.NaN : (parseNonNegativeInteger(value.raw) ?? Number.NaN);
}

function parseOffsetValue(value: QueryValue): number {
  if (!value.present) {
    return 0;
  }

  return value.raw === undefined ? Number.NaN : (parseNonNegativeInteger(value.raw) ?? Number.NaN);
}

export function parsePaginationQuery(query: Request["query"]): PaginationParams {
  const limit = parseLimitValue(parseQueryValue(query.limit));
  const offset = parseOffsetValue(parseQueryValue(query.offset));
  const fieldErrors: Record<string, string> = {};

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE_LIMIT) {
    fieldErrors.limit = `El límite debe ser un entero entre 1 y ${MAX_PAGE_LIMIT}.`;
  }

  if (!Number.isInteger(offset)) {
    fieldErrors.offset = "El desplazamiento debe ser un entero mayor o igual a 0.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Los parámetros de paginación son inválidos.",
      fieldErrors,
    );
  }

  return { limit, offset };
}

export function toPaginationMeta(pagination: PaginationParams, total: number): PaginationMeta {
  return {
    limit: pagination.limit,
    offset: pagination.offset,
    total,
    hasMore: pagination.offset + pagination.limit < total,
  };
}
