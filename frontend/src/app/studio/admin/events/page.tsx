import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { PaginationNav } from "@/components/pagination-nav";
import { isForbiddenError, isUnauthorizedError } from "@/lib/api-errors";
import { getEventsRequest, type EventDetail } from "@/lib/events";
import { requireAdmin } from "@/lib/guards";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";
import { getStudioEventPath } from "@/lib/user-paths";
import { DeleteEventButton } from "./delete-event-button";

export const metadata: Metadata = {
  title: "Eventos | Club Lúdico",
};

interface AdminEventsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeZone: "UTC",
});
const createdAtFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

async function loadEvents(token: string, page: number): Promise<PaginatedResponse<EventDetail>> {
  try {
    const result = await getEventsRequest(token, {
      limit: PAGE_SIZE,
      offset: getOffset(page),
    });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadEvents(token, totalPages);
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

export default async function AdminEventsPage({ searchParams }: AdminEventsPageProps) {
  const { page: rawPage } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const { token } = await requireAdmin();
  const result = await loadEvents(token, requestedPage);
  const totalPages = getTotalPages(result.pagination);
  const page = Math.min(requestedPage, totalPages);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-4xl">
        <BackLink href="/studio/admin" label="Volver al panel de administración" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-3xl font-semibold">Eventos</h1>
          <Link
            href="/studio/admin/events/new"
            className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Crear evento
          </Link>
        </div>

        {result.items.length === 0 ? (
          <p className="mt-8 text-sm opacity-70">Todavía no hay eventos creados.</p>
        ) : (
          <>
            <div className="mt-8 overflow-x-auto rounded-xl border border-border shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Fecha
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Título
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Descripción
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Anotados
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Creado por
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Creado el
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((event) => (
                    <tr key={event.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3">
                        {eventDateFormatter.format(new Date(event.date))}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={`/events/${event.id}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {event.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 opacity-80">{event.description ?? "—"}</td>
                      <td className="px-4 py-3">{event.attendeesCount}</td>
                      <td className="px-4 py-3">{event.author.name}</td>
                      <td className="px-4 py-3">
                        {createdAtFormatter.format(new Date(event.createdAt))}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/studio/admin/events/${event.id}/edit`}
                            className="text-sm underline underline-offset-4 opacity-80 hover:opacity-100"
                          >
                            Editar
                          </Link>
                          <Link
                            href={getStudioEventPath(event.id)}
                            className="text-sm underline underline-offset-4 opacity-80 hover:opacity-100"
                          >
                            Actividades
                          </Link>
                          <DeleteEventButton eventId={event.id} eventTitle={event.title} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationNav pathname="/studio/admin/events" page={page} totalPages={totalPages} />
          </>
        )}
      </section>
    </main>
  );
}
