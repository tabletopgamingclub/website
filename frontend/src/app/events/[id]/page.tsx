import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getApiError } from "@/lib/api-errors";
import { getEventRequest, type EventDetail } from "@/lib/events";

export const metadata: Metadata = {
  title: "Evento | Club Lúdico",
};

const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "full",
  timeZone: "UTC",
});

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
  const event = await loadEvent(id);

  return (
    <main className="flex flex-1 justify-center px-6 py-16">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <div>
          <Link
            href="/events"
            className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            Ver todos los eventos
          </Link>
          <p className="mt-6 text-sm uppercase tracking-wide opacity-60">
            {eventDateFormatter.format(new Date(event.date))}
          </p>
          <h1 className="mt-2 text-3xl font-semibold">{event.title}</h1>
          {event.description ? (
            <p className="mt-4 whitespace-pre-line opacity-80">{event.description}</p>
          ) : null}
          <p className="mt-4 text-sm opacity-60">Organiza: {event.author.name}</p>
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
                <li
                  key={activity.id}
                  className="rounded-xl border border-black/10 p-4 dark:border-white/15"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium">{activity.title}</h3>
                    <p className="mt-1 text-sm whitespace-pre-line opacity-80">
                      {activity.description}
                    </p>
                    <p className="mt-2 text-xs opacity-60">Propuesta por {activity.owner.name}</p>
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
