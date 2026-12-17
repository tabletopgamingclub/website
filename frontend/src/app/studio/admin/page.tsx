import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PaginationNav } from "@/components/pagination-nav";
import { getAdminUsersRequest, type AdminUser } from "@/lib/admin";
import { isForbiddenError, isUnauthorizedError } from "@/lib/api-errors";
import { getGlossaryTermsRequest } from "@/lib/glossary";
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

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const {
    page: rawPage,
    termsPage: rawTermsPage,
    requestsPage: rawRequestsPage,
  } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const requestedTermsPage = parsePageNumber(rawTermsPage);
  const requestedRequestsPage = parsePageNumber(rawRequestsPage);
  const { token } = await requireAdmin();
  const [result, requests, glossary] = await Promise.all([
    loadUsers(token, "APPROVED", requestedPage),
    loadUsers(token, "PENDING", requestedRequestsPage),
    loadGlossary(requestedTermsPage),
  ]);
  const totalPages = getTotalPages(result.pagination);
  const page = Math.min(requestedPage, totalPages);
  const users = result.items;
  const pendingTotal = requests.pagination.total;
  const requestsTotalPages = getTotalPages(requests.pagination);
  const requestsPage = Math.min(requestedRequestsPage, requestsTotalPages);
  const glossaryTotalPages = getTotalPages(glossary.pagination);
  const termsPage = Math.min(requestedTermsPage, glossaryTotalPages);

  return (
    <main className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-5xl">
        <p className="text-sm uppercase tracking-wide opacity-60">Panel de administración</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-3xl font-semibold">Usuarios del club</h1>
          <Link
            href={getUserPanelPath()}
            className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            Volver a mi panel
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/studio/admin/events"
            className="inline-block rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Eventos
          </Link>
          <Link
            href="/studio/admin/glossary-terms/new"
            className="inline-block rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Nuevo término del glosario
          </Link>
          <Link
            href={getUserActivitiesPath()}
            className="inline-block rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Mis actividades
          </Link>
        </div>

        {pendingTotal > 0 ? (
          <p className="mt-6 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            {pendingTotal === 1
              ? "Hay 1 solicitud de alta pendiente."
              : `Hay ${pendingTotal} solicitudes de alta pendientes.`}{" "}
            <a href="#solicitudes" className="font-medium underline underline-offset-4">
              Revisarlas
            </a>
          </p>
        ) : null}

        {users.length === 0 ? (
          <p className="mt-8 text-sm opacity-70">Todavía no hay usuarios registrados.</p>
        ) : (
          <>
            <div className="mt-8 overflow-x-auto rounded-xl border border-black/10 shadow-sm dark:border-white/15">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-black/10 bg-black/[0.03] dark:border-white/15 dark:bg-white/5">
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
                    <tr
                      key={user.id}
                      className="border-b border-black/5 align-top last:border-0 dark:border-white/10"
                    >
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
                          <div className="rounded-md border border-red-500/25 bg-red-500/10 p-2 text-xs text-red-900 dark:text-red-200">
                            <p className="font-semibold">Sancionado</p>
                            <p className="mt-0.5">Motivo: {user.activePenalty.reason}</p>
                            <p className="mt-0.5 opacity-80">
                              Hasta:{" "}
                              {penaltyDateFormatter.format(new Date(user.activePenalty.endsAt))}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs opacity-60">Sin sanción activa</span>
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

        <section id="solicitudes" className="mt-16 scroll-mt-6">
          <h2 className="text-2xl font-semibold">Solicitudes de alta</h2>
          <p className="mt-1 text-sm opacity-70">
            Las personas que se registraron desde la web no pueden ingresar hasta que las apruebes.
          </p>

          {requests.items.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">No hay solicitudes pendientes.</p>
          ) : (
            <>
              <div className="mt-4 overflow-x-auto rounded-xl border border-black/10 shadow-sm dark:border-white/15">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-black/10 bg-black/[0.03] dark:border-white/15 dark:bg-white/5">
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
                        className="border-b border-black/5 align-top last:border-0 dark:border-white/10"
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

        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold">Términos del glosario</h2>
            <Link
              href="/studio/admin/glossary-terms/new"
              className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
            >
              Nuevo término
            </Link>
          </div>

          {glossary.failed ? (
            <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
              No se pudieron cargar los términos. Intentá de nuevo en unos minutos.
            </p>
          ) : glossary.items.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">Todavía no hay términos en el glosario.</p>
          ) : (
            <>
              <GlossaryList terms={glossary.items} />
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
