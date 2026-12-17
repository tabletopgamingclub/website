import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { PaginationNav } from "@/components/pagination-nav";
import { getGlossaryTermsRequest } from "@/features/glossary/api";
import { getGlossaryCategoriesOrEmpty } from "@/features/glossary/categories-api";
import {
  getOffset,
  getTotalPages,
  loadPaginatedPage,
  PAGE_SIZE,
  parsePageNumber,
} from "@/lib/pagination";
import { isAdmin } from "@/lib/roles";
import { getCurrentUser } from "@/lib/session";
import { GlossaryList } from "@/features/glossary/components/glossary-list";
import { GlossarySearch } from "@/features/glossary/components/glossary-search";

export const metadata: Metadata = {
  title: "Glosario | Club Lúdico",
  description: "Términos y definiciones que se usan en el Club Lúdico.",
};

interface GlossaryPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readSearchParam(value: string | string[] | undefined): string | undefined {
  const trimmed = typeof value === "string" ? value.trim().slice(0, 100) : "";

  return trimmed.length > 0 ? trimmed : undefined;
}

export default async function GlossaryPage({ searchParams }: GlossaryPageProps) {
  const { page: rawPage, q: rawQuery, category: rawCategory } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const filters = { q: readSearchParam(rawQuery), category: readSearchParam(rawCategory) };
  const isFiltering = Boolean(filters.q || filters.category);
  const [loaded, user, categories] = await Promise.all([
    loadPaginatedPage(requestedPage, (currentPage) =>
      getGlossaryTermsRequest({
        ...filters,
        limit: PAGE_SIZE,
        offset: getOffset(currentPage),
      }),
    ),
    getCurrentUser(),
    getGlossaryCategoriesOrEmpty(),
  ]);
  const glossary = loaded.data;
  const page = loaded.page;
  const totalPages = getTotalPages(glossary.pagination);

  return (
    <PageShell back={{ href: "/", label: "Volver al inicio" }}>
      <PageHeader
        eyebrow="Comunidad"
        title="Glosario"
        description="Términos que usamos en el club, con su definición y un enlace directo a cada uno."
      />
      {user ? (
        <Link
          href={isAdmin(user) ? "/studio/admin/glossary?crear=1" : "/studio/glossary/proposals"}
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

        {isFiltering ? (
          <p aria-live="polite" className="mt-4 text-sm opacity-70">
            {glossary.pagination.total === 1
              ? "1 término encontrado."
              : `${glossary.pagination.total} términos encontrados.`}
          </p>
        ) : null}

        {glossary.items.length === 0 ? (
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
    </PageShell>
  );
}
