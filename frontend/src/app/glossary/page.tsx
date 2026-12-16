import type { Metadata } from "next";

import { PaginationNav } from "@/components/pagination-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getGlossaryTermsRequest, type GlossaryTerm } from "@/lib/glossary";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";
import { isAdmin } from "@/lib/roles";
import { getCurrentUser } from "@/lib/session";
import { GlossaryList } from "./glossary-list";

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

async function loadGlossary(page: number): Promise<GlossaryData> {
  try {
    const result = await getGlossaryTermsRequest({ limit: PAGE_SIZE, offset: getOffset(page) });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadGlossary(totalPages);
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
  const { page: rawPage } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const [user, glossary] = await Promise.all([getCurrentUser(), loadGlossary(requestedPage)]);
  const canManage = user !== null && isAdmin(user);
  const totalPages = getTotalPages(glossary.pagination);
  const page = Math.min(requestedPage, totalPages);

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="flex flex-1 justify-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="w-full max-w-3xl">
          <p className="text-sm uppercase tracking-wide opacity-60">Comunidad</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Glosario</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-70">
            Términos que usamos en el club, con su definición y un enlace directo a cada uno.
          </p>

          <section aria-labelledby="terminos" className="mt-10">
            <h2 id="terminos" className="text-lg font-semibold">
              Términos
            </h2>

            {glossary.failed ? (
              <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
                No se pudieron cargar los términos. Intentá de nuevo en unos minutos.
              </p>
            ) : glossary.items.length === 0 ? (
              <p className="mt-4 text-sm opacity-70">Todavía no hay términos en el glosario.</p>
            ) : (
              <>
                <GlossaryList terms={glossary.items} canManage={canManage} />
                <PaginationNav pathname="/glossary" page={page} totalPages={totalPages} />
              </>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
