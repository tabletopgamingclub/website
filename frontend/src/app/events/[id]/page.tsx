import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { GlossaryTermChips } from "@/components/glossary-term-chips";
import { getApiError } from "@/lib/api-errors";
import { formatAttendeesCount, isPastEventDate } from "@/lib/event-attendance";
import { getEventAttendanceRequest, getEventRequest, type EventDetail } from "@/lib/events";
import { getCurrentUser, getSessionToken } from "@/lib/session";
import { getStudioEventPath } from "@/lib/user-paths";
import { AttendanceButton } from "./attendance-button";

export const metadata: Metadata = {
  title: "Evento | Club Lúdico",
};

const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "full",
  timeZone: "UTC",
});

const manageLinkClassName =
  "inline-flex min-h-11 items-center rounded-md border border-border-strong px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

async function loadIsAttending(eventId: string): Promise<boolean> {
  const token = await getSessionToken();

  if (!token) {
    return false;
  }

  try {
    return await getEventAttendanceRequest(token, eventId);
  } catch {
    return false;
  }
}

async function loadEvent(eventId: string): Promise<EventDetail> {
  try {
    return await getEventRequest(eventId);
  } catch (error) {
    if (getApiError(error)?.status === 404) {
      notFound();
    }

    throw error;
  }
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const [event, user] = await Promise.all([loadEvent(id), getCurrentUser()]);
  const isAdmin = user?.role === "ADMIN";
  const isPast = isPastEventDate(event.date);
  const isAttending = user ? await loadIsAttending(event.id) : false;

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <div>
          <BackLink href="/events" label="Volver a eventos" />
          <p className="mt-4 text-sm uppercase tracking-wide opacity-70">
            {eventDateFormatter.format(new Date(event.date))}
          </p>
          <h1 className="mt-2 text-3xl font-semibold">{event.title}</h1>
          {event.description ? (
            <p className="mt-4 whitespace-pre-line opacity-80">{event.description}</p>
          ) : null}
          <p className="mt-4 text-sm opacity-70">Organiza: {event.author.name}</p>
          <section aria-label="Asistencia" className="mt-6 rounded-xl border border-border p-4">
            <p className="text-sm font-medium">{formatAttendeesCount(event.attendeesCount)}</p>
            {isPast ? (
              <p className="mt-2 text-sm opacity-70">Este evento ya pasó.</p>
            ) : user ? (
              <div className="mt-3">
                <AttendanceButton eventId={event.id} isAttending={isAttending} />
              </div>
            ) : null}
          </section>
          {user ? (
            <nav aria-label="Gestionar este evento" className="mt-6 flex flex-wrap gap-3">
              {isAdmin ? (
                <Link
                  href={`/studio/admin/events/${encodeURIComponent(event.id)}/edit`}
                  className={manageLinkClassName}
                >
                  Editar evento
                </Link>
              ) : null}
              <Link href={getStudioEventPath(event.id)} className={manageLinkClassName}>
                {isAdmin ? "Gestionar actividades" : "Vincular mis actividades"}
              </Link>
            </nav>
          ) : null}
        </div>

        <section>
          <h2 className="text-lg font-semibold">Actividades vinculadas</h2>
          {event.activities.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">
              Todavía no hay actividades vinculadas a este evento.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {event.activities.map((activity) => (
                <li key={activity.id} className="rounded-xl border border-border p-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium">{activity.title}</h3>
                    <p className="mt-1 text-sm whitespace-pre-line opacity-80">
                      {activity.description}
                    </p>
                    <GlossaryTermChips terms={activity.glossaryTerms} className="mt-2" />
                    <p className="mt-2 text-xs opacity-70">Propuesta por {activity.owner.name}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
