import Link from "next/link";

import { getPageHref } from "@/lib/pagination";

interface PaginationNavProps {
  pathname: string;
  page: number;
  totalPages: number;
  param?: string;
}

const linkClassName =
  "inline-block rounded-md border border-black/15 px-3 py-1.5 text-sm transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground dark:border-white/20 dark:hover:bg-white/10";

export function PaginationNav({ pathname, page, totalPages, param }: PaginationNavProps) {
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
        <Link href={getPageHref(pathname, currentPage - 1, param)} className={linkClassName}>
          Anterior
        </Link>
      ) : (
        <span className={`${linkClassName} opacity-40`}>Anterior</span>
      )}

      <span aria-live="polite" className="opacity-70">
        Página {currentPage} de {totalPages}
      </span>

      {hasNext ? (
        <Link href={getPageHref(pathname, currentPage + 1, param)} className={linkClassName}>
          Siguiente
        </Link>
      ) : (
        <span className={`${linkClassName} opacity-40`}>Siguiente</span>
      )}
    </nav>
  );
}
