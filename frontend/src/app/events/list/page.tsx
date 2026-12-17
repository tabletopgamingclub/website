import type { Metadata } from "next";
import Link from "next/link";

import { BackLink } from "@/components/back-link";
import { PaginationNav } from "@/components/pagination-nav";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { formatAttendeesCount } from "@/lib/event-attendance";
import { getUpcomingEventsRequest, type EventDetail } from "@/lib/events";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";

import { EventsViewNav } from "../events-view-nav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Próximos eventos | Club Lúdico",
  description: "Fechas y juntadas del Club Lúdico, con las actividades de cada una.",
};

const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "full",
  timeZone: "UTC",
});

interface EventsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

interface EventsData extends PaginatedResponse<EventDetail> {
  failed: boolean;
}

async function loadEvents(page: number): Promise<EventsData> {
  try {
    const result = await getUpcomingEventsRequest({
      limit: PAGE_SIZE,
      offset: getOffset(page),
    });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadEvents(totalPages);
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

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const { page: rawPage } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const events = await loadEvents(requestedPage);
  const totalPages = getTotalPages(events.pagination);
  const page = Math.min(requestedPage, totalPages);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-3xl">
        <BackLink href="/" label="Volver al inicio" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Agenda del club</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Próximos eventos</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-70">
          Las próximas juntadas del club y las actividades que propusieron los miembros para cada
          una.
        </p>
        <EventsViewNav current="list" />

        {events.failed ? (
          <p role="alert" className="mt-10 text-sm text-danger">
            No se pudieron cargar los eventos. Intentá de nuevo en unos minutos.
          </p>
        ) : events.items.length === 0 ? (
          <p className="mt-10 text-sm opacity-70">
            Por ahora no hay eventos programados. Volvé a fijarte más adelante.
          </p>
        ) : (
          <>
            <ol className="mt-10 flex flex-col gap-6">
              {events.items.map((event) => (
                <li key={event.id} className="reveal">
                  <SpotlightCard className="rounded-xl border border-border p-5 transition-colors hover:border-border-strong">
                    <p className="text-sm uppercase tracking-wide opacity-70">
                      {eventDateFormatter.format(new Date(event.date))}
                    </p>
                    <h2 className="mt-1 text-xl font-semibold">
                      <Link
                        href={`/events/${event.id}`}
                        className="rounded-md underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {event.title}
                      </Link>
                    </h2>
                    {event.description ? (
                      <p className="mt-2 text-sm leading-relaxed whitespace-pre-line opacity-80">
                        {event.description}
                      </p>
                    ) : null}

                    <p className="mt-3 text-sm font-medium">
                      {formatAttendeesCount(event.attendeesCount)}
                    </p>

                    <h3 className="mt-4 text-sm font-medium">Actividades</h3>
                    {event.activities.length === 0 ? (
                      <p className="mt-1 text-sm opacity-70">Todavía no hay actividades.</p>
                    ) : (
                      <ul className="mt-2 flex flex-col gap-2">
                        {event.activities.map((activity) => (
                          <li key={activity.id} className="text-sm">
                            <span className="font-medium">{activity.title}</span>
                            <span className="opacity-70">
                              {" "}
                              · propuesta por {activity.owner.name}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <Link
                      href={`/events/${event.id}`}
                      className="mt-4 inline-block text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
                    >
                      Ver detalle
                    </Link>
                  </SpotlightCard>
                </li>
              ))}
            </ol>
            <PaginationNav pathname="/events/list" page={page} totalPages={totalPages} />
          </>
        )}
      </div>
    </main>
  );
}
