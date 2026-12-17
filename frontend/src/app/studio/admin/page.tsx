import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { ExternalLink } from "@/components/external-link";
import { PaginationNav } from "@/components/pagination-nav";
import { getAdminUsersRequest, type AdminUser } from "@/lib/admin";
import { isForbiddenError, isUnauthorizedError } from "@/lib/api-errors";
import { getGlossaryProposalsRequest, getGlossaryTermsRequest } from "@/lib/glossary";
import { getGlossaryCategoriesOrEmpty } from "@/lib/glossary-categories";
import { requireAdmin } from "@/lib/guards";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";
import type { GlossaryTerm } from "@/lib/types";
import { getUserActivitiesPath, getUserPanelPath } from "@/lib/user-paths";
import type { UserStatus } from "@/lib/user-status";
import { GlossaryList } from "./glossary-terms/glossary-list";
import { ProposalReviewActions } from "./glossary-terms/proposal-review-actions";
import { RegistrationRequestActions } from "./registration-request-actions";
import { UserPenaltyControls } from "./user-penalty-controls";
import { UserRoleSelect } from "./user-role-select";

export const metadata: Metadata = {
  title: "Panel de administración | Club Lúdico",
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });
const penaltyDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
});

interface AdminPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

interface GlossaryData extends PaginatedResponse<GlossaryTerm> {
  failed: boolean;
}

async function loadUsers(
  token: string,
  status: UserStatus,
  page: number,
): Promise<PaginatedResponse<AdminUser>> {
  try {
    const result = await getAdminUsersRequest(token, {
      limit: PAGE_SIZE,
      offset: getOffset(page),
      status,
    });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadUsers(token, status, totalPages);
    }

    return result;
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect("/login");
    }

    if (isForbiddenError(error)) {
      redirect("/studio");
    }

    throw error;
  }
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

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const {
    page: rawPage,
    termsPage: rawTermsPage,
    requestsPage: rawRequestsPage,
    proposalsPage: rawProposalsPage,
  } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const requestedTermsPage = parsePageNumber(rawTermsPage);
  const requestedRequestsPage = parsePageNumber(rawRequestsPage);
  const requestedProposalsPage = parsePageNumber(rawProposalsPage);
  const { token } = await requireAdmin();
  const [result, requests, glossary, proposals, categories] = await Promise.all([
    loadUsers(token, "APPROVED", requestedPage),
    loadUsers(token, "PENDING", requestedRequestsPage),
    loadGlossary(requestedTermsPage),
    loadProposals(token, requestedProposalsPage),
    getGlossaryCategoriesOrEmpty(),
  ]);
  const totalPages = getTotalPages(result.pagination);
  const page = Math.min(requestedPage, totalPages);
  const users = result.items;
  const pendingTotal = requests.pagination.total;
  const requestsTotalPages = getTotalPages(requests.pagination);
  const requestsPage = Math.min(requestedRequestsPage, requestsTotalPages);
  const glossaryTotalPages = getTotalPages(glossary.pagination);
  const termsPage = Math.min(requestedTermsPage, glossaryTotalPages);
  const proposalsTotal = proposals.pagination.total;
  const proposalsTotalPages = getTotalPages(proposals.pagination);
  const proposalsPage = Math.min(requestedProposalsPage, proposalsTotalPages);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-5xl">
        <BackLink href={getUserPanelPath()} label="Volver a mi panel" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <h1 className="mt-2 text-3xl font-semibold">Usuarios del club</h1>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/studio/admin/events"
            className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Eventos
          </Link>
          <Link
            href="/studio/admin/activities"
            className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Actividades
          </Link>
          <Link
            href="/studio/admin/glossary-terms/new"
            className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Nuevo término del glosario
          </Link>
          <Link
            href={getUserActivitiesPath()}
            className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Mis actividades
          </Link>
        </div>

        {pendingTotal > 0 ? (
          <p className="mt-6 rounded-md border border-warning bg-warning/25 p-3 text-sm">
            {pendingTotal === 1
              ? "Hay 1 solicitud de alta pendiente."
              : `Hay ${pendingTotal} solicitudes de alta pendientes.`}{" "}
            <a href="#solicitudes" className="font-medium underline underline-offset-4">
              Revisarlas
            </a>
          </p>
        ) : null}

        {proposalsTotal > 0 ? (
          <p className="mt-3 rounded-md border border-warning bg-warning/25 p-3 text-sm">
            {proposalsTotal === 1
              ? "Hay 1 término propuesto para el glosario."
              : `Hay ${proposalsTotal} términos propuestos para el glosario.`}{" "}
            <a href="#propuestas" className="font-medium underline underline-offset-4">
              Revisarlos
            </a>
          </p>
        ) : null}

        {users.length === 0 ? (
          <p className="mt-8 text-sm opacity-70">Todavía no hay usuarios registrados.</p>
        ) : (
          <>
            <div className="mt-8 overflow-x-auto rounded-xl border border-border shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Nombre
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Usuario
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Rol
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Alta
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Estado de sanción
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-border align-top last:border-0">
                      <td className="px-4 py-3">{user.name}</td>
                      <td className="px-4 py-3 opacity-80">{user.username}</td>
                      <td className="px-4 py-3">
                        <UserRoleSelect userId={user.id} userName={user.name} role={user.role} />
                      </td>
                      <td className="px-4 py-3 opacity-80">
                        {dateFormatter.format(new Date(user.createdAt))}
                      </td>
                      <td className="px-4 py-3">
                        {user.activePenalty ? (
                          <div className="rounded-md border border-danger/30 bg-danger/10 p-2 text-xs text-danger">
                            <p className="font-semibold">Sancionado</p>
                            <p className="mt-0.5">Motivo: {user.activePenalty.reason}</p>
                            <p className="mt-0.5 opacity-80">
                              Hasta:{" "}
                              {penaltyDateFormatter.format(new Date(user.activePenalty.endsAt))}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs opacity-70">Sin sanción activa</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <UserPenaltyControls
                          userId={user.id}
                          userName={user.name}
                          isAdminUser={user.role === "ADMIN"}
                          activePenalty={user.activePenalty}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationNav pathname="/studio/admin" page={page} totalPages={totalPages} />
          </>
        )}

        <section id="solicitudes" className="mt-16 scroll-mt-24">
          <h2 className="text-2xl font-semibold">Solicitudes de alta</h2>
          <p className="mt-1 text-sm opacity-70">
            Las personas que se registraron desde la web no pueden ingresar hasta que las apruebes.
          </p>

          {requests.items.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">No hay solicitudes pendientes.</p>
          ) : (
            <>
              <div className="mt-4 overflow-x-auto rounded-xl border border-border shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-surface">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Nombre
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Usuario
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Solicitada
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.items.map((request) => (
                      <tr
                        key={request.id}
                        className="border-b border-border align-top last:border-0"
                      >
                        <td className="px-4 py-3">{request.name}</td>
                        <td className="px-4 py-3 opacity-80">{request.username}</td>
                        <td className="px-4 py-3 opacity-80">
                          {dateFormatter.format(new Date(request.createdAt))}
                        </td>
                        <td className="px-4 py-3">
                          <RegistrationRequestActions userId={request.id} userName={request.name} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PaginationNav
                pathname="/studio/admin"
                param="requestsPage"
                page={requestsPage}
                totalPages={requestsTotalPages}
              />
            </>
          )}
        </section>

        <section id="propuestas" className="mt-16 scroll-mt-24">
          <h2 className="text-2xl font-semibold">Términos propuestos</h2>
          <p className="mt-1 text-sm opacity-70">
            Los miembros pueden proponer términos. No se publican en el glosario hasta que los
            apruebes; rechazar una propuesta la elimina.
          </p>

          {proposals.failed ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              No se pudieron cargar las propuestas. Intentá de nuevo en unos minutos.
            </p>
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
                      <ProposalReviewActions termId={proposal.id} term={proposal.term} />
                    </div>
                  </li>
                ))}
              </ul>
              <PaginationNav
                pathname="/studio/admin"
                param="proposalsPage"
                page={proposalsPage}
                totalPages={proposalsTotalPages}
              />
            </>
          )}
        </section>

        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold">Términos del glosario</h2>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/studio/admin/glossary-categories"
                className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
              >
                Categorías
              </Link>
              <Link
                href="/studio/admin/glossary-terms/new"
                className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
              >
                Nuevo término
              </Link>
            </div>
          </div>

          {glossary.failed ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              No se pudieron cargar los términos. Intentá de nuevo en unos minutos.
            </p>
          ) : glossary.items.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">Todavía no hay términos en el glosario.</p>
          ) : (
            <>
              <GlossaryList terms={glossary.items} categories={categories} />
              <PaginationNav
                pathname="/studio/admin"
                param="termsPage"
                page={termsPage}
                totalPages={glossaryTotalPages}
              />
            </>
          )}
        </section>
      </section>
    </main>
  );
}
