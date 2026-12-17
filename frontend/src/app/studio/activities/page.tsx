import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { getOwnActivitiesRequest } from "@/features/activities/api";
import { isUnauthorizedError } from "@/lib/api/errors";
import { getUpcomingEventsRequest, type EventDetail } from "@/features/events/api";
import { getGlossaryTermOptions } from "@/features/glossary/api";
import { requireSession } from "@/lib/guards";
import type { Activity } from "@/lib/types";
import { getStudioEventPath, getUserPanelPath } from "@/lib/user-paths";
import { MemberActivities } from "@/features/activities/components/member-activities-list";

export const metadata: Metadata = {
  title: "Mis actividades | Club Lúdico",
};

const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeZone: "UTC",
});

const penaltyDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeStyle: "short",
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

interface ActivitiesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ActivitiesPage({ searchParams }: ActivitiesPageProps) {
  const { crear } = await searchParams;
  const { token, user } = await requireSession();
  const [activities, upcomingEvents, glossaryTerms] = await Promise.all([
    loadActivities(token),
    loadUpcomingEvents(),
    getGlossaryTermOptions(),
  ]);
  const hasPenalty = Boolean(user.activePenalty);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <div className="flex w-full max-w-3xl flex-col gap-8">
        <div>
          <BackLink href={getUserPanelPath()} label="Volver al panel" />
          <p className="mt-4 text-sm uppercase tracking-wide opacity-70">Mi panel</p>
          <h1 className="mt-2 text-3xl font-semibold">Mis actividades</h1>
          <p className="mt-2 text-sm opacity-70">
            Para sumar una actividad a una juntada, elegí el evento desde{" "}
            <Link href="#eventos" className="underline underline-offset-4">
              Próximos eventos
            </Link>{" "}
            y vinculala desde su detalle.
          </p>
        </div>

        {user.activePenalty ? (
          <div
            role="alert"
            className="rounded-lg border border-danger/30 bg-danger/10 p-4 text-sm text-danger"
          >
            <p className="font-semibold">Tenés una sanción activa</p>
            <p className="mt-1">
              <span className="font-medium">Motivo:</span> {user.activePenalty.reason}
            </p>
            <p className="mt-1">
              <span className="font-medium">Vigente hasta:</span>{" "}
              {penaltyDateFormatter.format(new Date(user.activePenalty.endsAt))}
            </p>
            <p className="mt-2 text-xs opacity-80">
              Mientras dure la sanción no vas a poder crear actividades en el club.
            </p>
          </div>
        ) : null}

        <section aria-label="Actividades creadas">
          <MemberActivities
            activities={activities}
            glossaryTerms={glossaryTerms}
            canCreate={!hasPenalty}
            initialCreateOpen={crear === "1"}
          />
        </section>

        <section id="eventos" className="scroll-mt-24">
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
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm uppercase tracking-wide opacity-70">
                      {eventDateFormatter.format(new Date(event.date))}
                    </p>
                    <h3 className="mt-1 font-medium">{event.title}</h3>
                  </div>
                  <Link
                    href={getStudioEventPath(event.id)}
                    className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
