import Link from "next/link";

import { getPageHref } from "@/lib/pagination";

interface PaginationNavProps {
  pathname: string;
  page: number;
  totalPages: number;
  param?: string;
  query?: Record<string, string | undefined>;
}

const linkClassName =
  "inline-block rounded-md border border-border-strong px-3 py-1.5 text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function PaginationNav({ pathname, page, totalPages, param, query }: PaginationNavProps) {
  if (totalPages <= 1) {
    return null;
  }

  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav
      aria-label="Paginación"
      className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      {hasPrevious ? (
        <Link href={getPageHref(pathname, currentPage - 1, param, query)} className={linkClassName}>
          Anterior
        </Link>
      ) : (
        <span className={`${linkClassName} opacity-40`}>Anterior</span>
      )}

      <span aria-live="polite" className="opacity-70">
        Página {currentPage} de {totalPages}
      </span>

      {hasNext ? (
        <Link href={getPageHref(pathname, currentPage + 1, param, query)} className={linkClassName}>
          Siguiente
        </Link>
      ) : (
        <span className={`${linkClassName} opacity-40`}>Siguiente</span>
      )}
    </nav>
  );
}
