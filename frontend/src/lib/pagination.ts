export const PAGE_SIZE = 20;

export interface PaginationParams {
  limit?: number;
  offset?: number;
}

export interface PaginationMeta {
  limit: number;
  offset: number;
  total: number;
  hasMore: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export function parsePageNumber(value: string | string[] | undefined): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return 1;
  }

  const page = Number(value);

  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

export function getOffset(page: number, limit = PAGE_SIZE): number {
  return (page - 1) * limit;
}

export function getTotalPages(pagination: PaginationMeta): number {
  return Math.max(1, Math.ceil(pagination.total / pagination.limit));
}

/**
 * Carga una página y, si el backend informa que quedó fuera de rango,
 * vuelve a solicitar la última página válida.
 */
export async function loadPaginatedPage<T>(
  requestedPage: number,
  load: (page: number) => Promise<PaginatedResponse<T>>,
): Promise<{ data: PaginatedResponse<T>; page: number }> {
  const data = await load(requestedPage);
  const totalPages = getTotalPages(data.pagination);

  if (requestedPage > totalPages) {
    return { data: await load(totalPages), page: totalPages };
  }

  return { data, page: Math.min(requestedPage, totalPages) };
}

export function getPageHref(
  pathname: string,
  page: number,
  param = "page",
  query: Record<string, string | undefined> = {},
): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value) {
      search.set(key, value);
    }
  }

  if (page > 1) {
    search.set(param, String(page));
  }

  const queryString = search.toString();

  return queryString ? `${pathname}?${queryString}` : pathname;
}
