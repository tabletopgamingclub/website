import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getOwnActivitiesRequest } from "@/lib/activities";
import { isUnauthorizedError } from "@/lib/api-errors";
import { getUpcomingEventsRequest, type EventDetail } from "@/lib/events";
import { requireSession } from "@/lib/guards";
import type { Activity } from "@/lib/types";
import { getStudioEventPath, getUserPanelPath } from "@/lib/user-paths";
import { CreateActivityForm } from "./create-activity-form";

export const metadata: Metadata = {
  title: "Mis actividades | Club Lúdico",
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });
const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeZone: "UTC",
});

async function loadActivities(token: string): Promise<Activity[]> {
  try {
    return await getOwnActivitiesRequest(token);
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect("/login");
    }

    throw error;
  }
}

async function loadUpcomingEvents(): Promise<EventDetail[]> {
  try {
    const result = await getUpcomingEventsRequest();

    return result.items;
  } catch {
    return [];
  }
}

export default async function ActivitiesPage() {
  const { token } = await requireSession();
  const [activities, upcomingEvents] = await Promise.all([
    loadActivities(token),
    loadUpcomingEvents(),
  ]);

  return (
    <main className="flex flex-1 justify-center px-6 py-16">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-wide opacity-60">Mi panel</p>
            <h1 className="mt-2 text-3xl font-semibold">Mis actividades</h1>
          </div>
          <Link
            href={getUserPanelPath()}
            className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            Volver al panel
          </Link>
        </div>

        <p className="-mt-6 text-sm opacity-70">
          Para sumar una actividad a una juntada, elegí el evento desde{" "}
          <Link href="#eventos" className="underline underline-offset-4">
            Próximos eventos
          </Link>{" "}
          y vinculala desde su detalle.
        </p>

        <section className="rounded-xl border border-black/10 p-6 shadow-sm dark:border-white/15">
          <h2 className="mb-4 text-lg font-semibold">Crear una actividad</h2>
          <CreateActivityForm />
        </section>

        <section>
          <h2 className="text-lg font-semibold">Actividades creadas</h2>
          {activities.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">Todavía no creaste ninguna actividad.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {activities.map((activity) => (
                <li
                  key={activity.id}
                  className="rounded-xl border border-black/10 p-4 dark:border-white/15"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium">{activity.title}</h3>
                    <p className="text-xs opacity-60">
                      {dateFormatter.format(new Date(activity.createdAt))}
                    </p>
                  </div>
                  <p className="mt-2 text-sm whitespace-pre-line opacity-80">
                    {activity.description}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="eventos">
          <h2 className="text-lg font-semibold">Próximos eventos</h2>
          {upcomingEvents.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">
              Por ahora no hay eventos programados.{" "}
              <Link href="/events" className="underline underline-offset-4">
                Ver todos los eventos
              </Link>
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {upcomingEvents.map((event) => (
                <li
                  key={event.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-black/10 p-4 dark:border-white/15"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm uppercase tracking-wide opacity-60">
                      {eventDateFormatter.format(new Date(event.date))}
                    </p>
                    <h3 className="mt-1 font-medium">{event.title}</h3>
                  </div>
                  <Link
                    href={getStudioEventPath(event.id)}
                    className="rounded-md border border-black/15 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
                  >
                    Vincular actividades
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
