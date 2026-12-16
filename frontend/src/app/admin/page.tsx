import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PaginationNav } from "@/components/pagination-nav";
import { getAdminUsersRequest, type AdminUser } from "@/lib/admin";
import { isForbiddenError, isUnauthorizedError } from "@/lib/api-errors";
import { requireAdmin } from "@/lib/guards";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";
import { getUserActivitiesPath, getUserPanelPath } from "@/lib/user-paths";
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

async function loadUsers(token: string, page: number): Promise<PaginatedResponse<AdminUser>> {
  try {
    const result = await getAdminUsersRequest(token, {
      limit: PAGE_SIZE,
      offset: getOffset(page),
    });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadUsers(token, totalPages);
    }

    return result;
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect("/login");
    }

    if (isForbiddenError(error)) {
      redirect("/u");
    }

    throw error;
  }
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const { page: rawPage } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const { token, user: currentUser } = await requireAdmin();
  const result = await loadUsers(token, requestedPage);
  const totalPages = getTotalPages(result.pagination);
  const page = Math.min(requestedPage, totalPages);
  const users = result.items;

  return (
    <main className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-5xl">
        <p className="text-sm uppercase tracking-wide opacity-60">Panel de administración</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-3xl font-semibold">Usuarios del club</h1>
          <Link
            href={getUserPanelPath(currentUser.username)}
            className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            Volver a mi panel
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/admin/events"
            className="inline-block rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Eventos
          </Link>
          <Link
            href="/admin/glossary-terms/new"
            className="inline-block rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Nuevo término del glosario
          </Link>
          <Link
            href={getUserActivitiesPath(currentUser.username)}
            className="inline-block rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Mis actividades
          </Link>
        </div>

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
            <PaginationNav pathname="/admin" page={page} totalPages={totalPages} />
          </>
        )}
      </section>
    </main>
  );
}
