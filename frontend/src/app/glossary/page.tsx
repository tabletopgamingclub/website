import type { Metadata } from "next";
import Link from "next/link";

import { BackLink } from "@/components/back-link";
import { PaginationNav } from "@/components/pagination-nav";
import { getGlossaryTermsRequest, type GlossarySearchParams } from "@/lib/glossary";
import { getGlossaryCategoriesOrEmpty } from "@/lib/glossary-categories";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";
import { isAdmin } from "@/lib/roles";
import { getCurrentUser } from "@/lib/session";
import type { GlossaryTerm } from "@/lib/types";
import { GlossaryList } from "./glossary-list";
import { GlossarySearch } from "./glossary-search";

export const metadata: Metadata = {
  title: "Glosario | Club Lúdico",
  description: "Términos y definiciones que se usan en el Club Lúdico.",
};

interface GlossaryPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

interface GlossaryData extends PaginatedResponse<GlossaryTerm> {
  failed: boolean;
}

function readSearchParam(value: string | string[] | undefined): string | undefined {
  const trimmed = typeof value === "string" ? value.trim().slice(0, 100) : "";

  return trimmed.length > 0 ? trimmed : undefined;
}

async function loadGlossary(
  page: number,
  filters: Pick<GlossarySearchParams, "q" | "category">,
): Promise<GlossaryData> {
  try {
    const result = await getGlossaryTermsRequest({
      ...filters,
      limit: PAGE_SIZE,
      offset: getOffset(page),
    });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadGlossary(totalPages, filters);
    }

    return { ...result, failed: false };
  } catch {
    return {
      items: [],
      pagination: { limit: PAGE_SIZE, offset: 0, total: 0, hasMore: false },
      failed: true,
    };
  }
}

export default async function GlossaryPage({ searchParams }: GlossaryPageProps) {
  const { page: rawPage, q: rawQuery, category: rawCategory } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const filters = { q: readSearchParam(rawQuery), category: readSearchParam(rawCategory) };
  const isFiltering = Boolean(filters.q || filters.category);
  const [glossary, user, categories] = await Promise.all([
    loadGlossary(requestedPage, filters),
    getCurrentUser(),
    getGlossaryCategoriesOrEmpty(),
  ]);
  const totalPages = getTotalPages(glossary.pagination);
  const page = Math.min(requestedPage, totalPages);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-3xl">
        <BackLink href="/" label="Volver al inicio" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Comunidad</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Glosario</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-70">
          Términos que usamos en el club, con su definición y un enlace directo a cada uno.
        </p>
        {user ? (
          <Link
            href={isAdmin(user) ? "/studio/admin/glossary-terms/new" : "/studio/glossary/proposals"}
            className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {isAdmin(user) ? "Agregar un término" : "Proponer un término"}
          </Link>
        ) : null}

        <section aria-labelledby="terminos" className="mt-10">
          <h2 id="terminos" className="text-lg font-semibold">
            Términos
          </h2>

          <div className="mt-4">
            <GlossarySearch categories={categories} query={filters.q} category={filters.category} />
          </div>

          {isFiltering && !glossary.failed ? (
            <p aria-live="polite" className="mt-4 text-sm opacity-70">
              {glossary.pagination.total === 1
                ? "1 término encontrado."
                : `${glossary.pagination.total} términos encontrados.`}
            </p>
          ) : null}

          {glossary.failed ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              No se pudieron cargar los términos. Intentá de nuevo en unos minutos.
            </p>
          ) : glossary.items.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">
              {isFiltering
                ? "No encontramos términos con esa búsqueda. Probá con otra palabra o categoría."
                : "Todavía no hay términos en el glosario."}
            </p>
          ) : (
            <>
              <GlossaryList terms={glossary.items} />
              <PaginationNav
                pathname="/glossary"
                page={page}
                totalPages={totalPages}
                query={filters}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
