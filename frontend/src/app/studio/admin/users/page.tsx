import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { PaginationNav } from "@/components/pagination-nav";
import { getAdminUsersRequest, type AdminUser } from "@/features/admin/api";
import { isForbiddenError, isUnauthorizedError } from "@/lib/api/errors";
import { requireAdmin } from "@/features/auth/guards";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";
import type { UserStatus } from "@/lib/types";
import { AdminRegistrationRequestActions } from "@/features/admin/components/admin-registration-request-actions";
import { AdminUserPenaltyControls } from "@/features/admin/components/admin-user-penalty-controls";
import { AdminUserRoleSelect } from "@/features/admin/components/admin-user-role-select";

export const metadata: Metadata = {
  title: "Usuarios | Club Lúdico",
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });
const penaltyDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
});

interface AdminUsersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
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

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const { page: rawPage, requestsPage: rawRequestsPage } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const requestedRequestsPage = parsePageNumber(rawRequestsPage);
  const { token } = await requireAdmin();
  const [result, requests] = await Promise.all([
    loadUsers(token, "APPROVED", requestedPage),
    loadUsers(token, "PENDING", requestedRequestsPage),
  ]);
  const totalPages = getTotalPages(result.pagination);
  const page = Math.min(requestedPage, totalPages);
  const users = result.items;
  const pendingTotal = requests.pagination.total;
  const requestsTotalPages = getTotalPages(requests.pagination);
  const requestsPage = Math.min(requestedRequestsPage, requestsTotalPages);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-5xl">
        <BackLink href="/studio/admin" label="Volver al panel de administración" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <h1 className="mt-2 text-3xl font-semibold">Usuarios del club</h1>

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
                        <AdminUserRoleSelect
                          userId={user.id}
                          userName={user.name}
                          role={user.role}
                        />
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
                        <AdminUserPenaltyControls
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
            <PaginationNav pathname="/studio/admin/users" page={page} totalPages={totalPages} />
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
                          <AdminRegistrationRequestActions
                            userId={request.id}
                            userName={request.name}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PaginationNav
                pathname="/studio/admin/users"
                param="requestsPage"
                page={requestsPage}
                totalPages={requestsTotalPages}
              />
            </>
          )}
        </section>
      </section>
    </main>
  );
}
