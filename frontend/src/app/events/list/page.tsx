import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { PaginationNav } from "@/components/pagination-nav";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { LiveAttendeesCount } from "@/features/realtime/components/live-attendees-count";
import { getUpcomingEventsRequest } from "@/features/events/api";
import {
  getOffset,
  getTotalPages,
  loadPaginatedPage,
  PAGE_SIZE,
  parsePageNumber,
} from "@/lib/pagination";

import { EventsViewNav } from "@/features/events/components/events-view-nav";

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

export default async function EventsListPage({ searchParams }: EventsPageProps) {
  const { page: rawPage } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const { data: events, page } = await loadPaginatedPage(requestedPage, (currentPage) =>
    getUpcomingEventsRequest({ limit: PAGE_SIZE, offset: getOffset(currentPage) }),
  );

  return (
    <PageShell back={{ href: "/", label: "Volver al inicio" }}>
      <PageHeader
        eyebrow="Agenda del club"
        title="Próximos eventos"
        description="Las próximas juntadas del club y las actividades que propusieron los miembros para cada una."
      />
      <EventsViewNav current="list" />
      <div>
        {events.items.length === 0 ? (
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
                      <LiveAttendeesCount eventId={event.id} initialCount={event.attendeesCount} />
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
            <PaginationNav
              pathname="/events/list"
              page={page}
              totalPages={getTotalPages(events.pagination)}
            />
          </>
        )}
      </div>
    </PageShell>
  );
}
