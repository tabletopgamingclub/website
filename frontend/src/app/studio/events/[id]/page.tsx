import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getOwnActivitiesRequest } from "@/lib/activities";
import { getApiError, isUnauthorizedError } from "@/lib/api-errors";
import { getEventRequest, type EventDetail } from "@/lib/events";
import { requireSession } from "@/lib/guards";
import type { Activity } from "@/lib/types";
import { getUserActivitiesPath } from "@/lib/user-paths";
import { LinkActivityForm } from "./link-activity-form";
import { UnlinkActivityButton } from "./unlink-activity-button";

export const metadata: Metadata = {
  title: "Vincular actividades | Club Lúdico",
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

async function loadOwnActivities(token: string): Promise<Activity[]> {
  try {
    return await getOwnActivitiesRequest(token);
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect("/login");
    }

    throw error;
  }
}

export default async function StudioEventPage({ params }: PageProps<"/studio/events/[id]">) {
  const { id } = await params;
  const { token } = await requireSession();
  const [event, ownActivities] = await Promise.all([loadEvent(id), loadOwnActivities(token)]);

  const ownActivityIds = new Set(ownActivities.map((activity) => activity.id));
  const linkedActivityIds = new Set(event.activities.map((activity) => activity.id));
  const linkableActivities = ownActivities.filter(
    (activity) => !linkedActivityIds.has(activity.id),
  );

  return (
    <main className="flex flex-1 justify-center px-6 py-16">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={getUserActivitiesPath()}
              className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
            >
              Volver a mis actividades
            </Link>
            <Link
              href={`/events/${encodeURIComponent(event.id)}`}
              className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
            >
              Ver página pública
            </Link>
          </div>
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
                  className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-black/10 p-4 dark:border-white/15"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium">{activity.title}</h3>
                    <p className="mt-1 text-sm whitespace-pre-line opacity-80">
                      {activity.description}
                    </p>
                    <p className="mt-2 text-xs opacity-60">Propuesta por {activity.owner.name}</p>
                  </div>
                  {ownActivityIds.has(activity.id) ? (
                    <UnlinkActivityButton
                      eventId={event.id}
                      activityId={activity.id}
                      activityTitle={activity.title}
                    />
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-black/10 p-6 shadow-sm dark:border-white/15">
          <h2 className="mb-4 text-lg font-semibold">Vincular una de mis actividades</h2>
          {ownActivities.length === 0 ? (
            <p className="text-sm opacity-70">
              Todavía no creaste actividades.{" "}
              <Link href={getUserActivitiesPath()} className="underline underline-offset-4">
                Crear una actividad
              </Link>
            </p>
          ) : linkableActivities.length === 0 ? (
            <p className="text-sm opacity-70">
              Todas tus actividades ya están vinculadas a este evento.
            </p>
          ) : (
            <LinkActivityForm eventId={event.id} activities={linkableActivities} />
          )}
        </section>
      </div>
    </main>
  );
}
