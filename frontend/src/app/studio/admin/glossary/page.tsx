import type { Metadata } from "next";

import { BackLink } from "@/components/back-link";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { ExternalLink } from "@/components/external-link";
import { PaginationNav } from "@/components/pagination-nav";
import { getGlossaryCategoriesOrEmpty } from "@/features/glossary/api";
import { getGlossaryProposalsRequest, getGlossaryTermsRequest } from "@/features/glossary/api";
import { requireAdmin } from "@/features/auth/guards";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";
import type { GlossaryTerm } from "@/lib/types";
import { AdminGlossaryList } from "@/features/admin/components/admin-glossary-list";
import { AdminProposalReviewActions } from "@/features/admin/components/admin-proposal-review-actions";

export const metadata: Metadata = {
  title: "Glosario | Club Lúdico",
};

interface AdminGlossaryPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

interface GlossaryData extends PaginatedResponse<GlossaryTerm> {
  failed: boolean;
}

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

async function loadTerms(page: number): Promise<GlossaryData> {
  try {
    const result = await getGlossaryTermsRequest({ limit: PAGE_SIZE, offset: getOffset(page) });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadTerms(totalPages);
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

async function loadProposals(token: string, page: number): Promise<GlossaryData> {
  try {
    const result = await getGlossaryProposalsRequest(token, {
      limit: PAGE_SIZE,
      offset: getOffset(page),
    });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadProposals(token, totalPages);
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

export default async function AdminGlossaryPage({ searchParams }: AdminGlossaryPageProps) {
  const { page: rawPage, proposalsPage: rawProposalsPage, crear } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const requestedProposalsPage = parsePageNumber(rawProposalsPage);
  const { token } = await requireAdmin();
  const [glossary, proposals, categories] = await Promise.all([
    loadTerms(requestedPage),
    loadProposals(token, requestedProposalsPage),
    getGlossaryCategoriesOrEmpty(),
  ]);
  const glossaryTotalPages = getTotalPages(glossary.pagination);
  const page = Math.min(requestedPage, glossaryTotalPages);
  const proposalsTotalPages = getTotalPages(proposals.pagination);
  const proposalsPage = Math.min(requestedProposalsPage, proposalsTotalPages);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-4xl">
        <BackLink href="/studio/admin" label="Volver al panel de administración" className="mb-4" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
            <h1 className="mt-2 text-3xl font-semibold">Glosario</h1>
            <p className="mt-2 text-sm opacity-70">
              Gestioná los términos publicados y revisá las propuestas de los miembros.
            </p>
          </div>
          <ButtonLink href="/studio/admin/glossary-categories" variant="secondary">
            Categorías
          </ButtonLink>
        </div>

        <section aria-labelledby="terminos" className="mt-8">
          {glossary.failed ? (
            <Alert className="mt-4">
              No se pudieron cargar los términos. Intentá de nuevo en unos minutos.
            </Alert>
          ) : (
            <>
              <AdminGlossaryList
                terms={glossary.items}
                categories={categories}
                initialCreateOpen={crear === "1"}
              />
              <PaginationNav
                pathname="/studio/admin/glossary"
                page={page}
                totalPages={glossaryTotalPages}
              />
            </>
          )}
        </section>

        <section id="propuestas" aria-labelledby="propuestas-title" className="mt-16 scroll-mt-24">
          <h2 id="propuestas-title" className="text-2xl font-semibold">
            Términos propuestos
          </h2>
          <p className="mt-1 text-sm opacity-70">
            Los miembros pueden proponer términos. No se publican en el glosario hasta que los
            apruebes; rechazar una propuesta la elimina.
          </p>

          {proposals.failed ? (
            <Alert className="mt-4">
              No se pudieron cargar las propuestas. Intentá de nuevo en unos minutos.
            </Alert>
          ) : proposals.items.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">No hay términos propuestos.</p>
          ) : (
            <>
              <ul className="mt-4 flex flex-col gap-4">
                {proposals.items.map((proposal) => (
                  <li key={proposal.id} className="rounded-xl border border-border p-4 sm:p-5">
                    <h3 className="text-lg font-semibold">{proposal.term}</h3>
                    <p className="mt-2 text-sm leading-relaxed whitespace-pre-line opacity-80">
                      {proposal.definition}
                    </p>
                    {proposal.externalUrl ? (
                      <ExternalLink href={proposal.externalUrl} className="mt-2" />
                    ) : null}
                    <p className="mt-3 text-xs opacity-60">
                      Propuesto
                      {proposal.proposedBy
                        ? ` por ${proposal.proposedBy.name} (@${proposal.proposedBy.username})`
                        : ""}{" "}
                      el {dateFormatter.format(new Date(proposal.createdAt))}
                    </p>
                    <div className="mt-3">
                      <AdminProposalReviewActions termId={proposal.id} term={proposal.term} />
                    </div>
                  </li>
                ))}
              </ul>
              <PaginationNav
                pathname="/studio/admin/glossary"
                param="proposalsPage"
                page={proposalsPage}
                totalPages={proposalsTotalPages}
              />
            </>
          )}
        </section>
      </section>
    </main>
  );
}
