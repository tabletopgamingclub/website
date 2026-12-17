import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { StudioActionCard } from "@/components/studio-action-card";
import { getOwnActivitiesRequest } from "@/features/activities/api";
import { isUnauthorizedError } from "@/lib/api/errors";
import { getUpcomingEventsRequest, type EventDetail } from "@/features/events/api";
import { requireSession } from "@/features/auth/guards";
import { isAdmin, ROLE_LABELS } from "@/lib/roles";
import type { Activity } from "@/lib/types";
import { getStudioActivitiesPath, getStudioProfilePath, STUDIO_PATH } from "@/lib/user-paths";
import { ActivitySummaryList } from "@/features/activities/components/activity-summary-list";
import { logoutAction } from "@/features/auth/actions";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { ButtonLink } from "@/components/ui/button";
import { OnlineCount } from "@/features/realtime/components/online-count";

export const metadata: Metadata = {
  title: "Mi panel | Club Lúdico",
};

const penaltyDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeStyle: "short",
});

const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeZone: "UTC",
});

const SUMMARY_LIMIT = 3;

async function loadOwnActivities(token: string): Promise<Activity[] | null> {
  try {
    return await getOwnActivitiesRequest(token);
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect("/login");
    }

    return null;
  }
}

async function loadNextEvent(): Promise<EventDetail | null> {
  try {
    const result = await getUpcomingEventsRequest();

    return result.items[0] ?? null;
  } catch {
    return null;
  }
}

export default async function StudioDashboardPage() {
  const { token, user } = await requireSession();
  const [activities, nextEvent] = await Promise.all([loadOwnActivities(token), loadNextEvent()]);

  const hasPenalty = Boolean(user.activePenalty);
  const sortedActivities =
    activities === null
      ? null
      : [...activities].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
  const recentActivities = sortedActivities?.slice(0, SUMMARY_LIMIT) ?? [];
  const activitiesHref = getStudioActivitiesPath();

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <div className="flex w-full max-w-4xl flex-col gap-8">
        <div>
          <BackLink href="/" label="Volver al inicio" />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-wide opacity-70">Mi panel</p>
              <h1 className="mt-2 text-3xl font-semibold">Hola, {user.name}</h1>
              <p className="mt-2 text-sm opacity-70">
                @{user.username} · {ROLE_LABELS[user.role]}
              </p>
              <div className="mt-3">
                <OnlineCount />
              </div>
            </div>
            {!hasPenalty ? (
              <ButtonLink href={`${activitiesHref}?crear=1`}>Nueva actividad</ButtonLink>
            ) : null}
          </div>
        </div>

        {user.activePenalty ? (
          <Alert>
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
          </Alert>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <section aria-labelledby="mis-actividades" className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="mis-actividades" className="text-lg font-semibold">
                Tus actividades
                {sortedActivities !== null ? (
                  <span className="ml-2 text-sm font-normal opacity-70">
                    ({sortedActivities.length})
                  </span>
                ) : null}
              </h2>
              <ButtonLink href={activitiesHref} variant="text">
                Ver todas
              </ButtonLink>
            </div>

            {activities === null ? (
              <Alert className="mt-4">
                <p>No pudimos cargar tus actividades. Intentá de nuevo en unos minutos.</p>
                <Link
                  href={STUDIO_PATH}
                  className="mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Reintentar
                </Link>
              </Alert>
            ) : recentActivities.length === 0 ? (
              <EmptyState
                className="mt-4"
                title="Todavía no creaste ninguna actividad."
                description={
                  hasPenalty
                    ? "Cuando termine la sanción vas a poder crear tu primera actividad."
                    : "Creá una propuesta para compartir en las próximas juntadas del club."
                }
              >
                {!hasPenalty ? (
                  <ButtonLink href={`${activitiesHref}?crear=1`} className="mt-4">
                    Crear mi primera actividad
                  </ButtonLink>
                ) : null}
              </EmptyState>
            ) : (
              <>
                <div className="mt-4">
                  <ActivitySummaryList activities={recentActivities} />
                </div>
                {sortedActivities !== null && sortedActivities.length > SUMMARY_LIMIT ? (
                  <p className="mt-3 text-sm opacity-70">
                    Mostrando las {SUMMARY_LIMIT} más recientes.
                  </p>
                ) : null}
              </>
            )}
          </section>

          <aside aria-labelledby="opciones-panel" className="flex flex-col gap-4">
            <h2 id="opciones-panel" className="text-lg font-semibold">
              Opciones
            </h2>
            <div className="flex flex-col gap-3">
              <StudioActionCard
                href={activitiesHref}
                title="Mis actividades"
                description="Creá, editá o eliminá tus actividades."
              />
              <StudioActionCard
                href={`${activitiesHref}#eventos`}
                title="Vincular a próximos eventos"
                description="Sumá tus actividades a las próximas juntadas."
                meta={
                  nextEvent
                    ? `Próximo: ${nextEvent.title} · ${eventDateFormatter.format(new Date(nextEvent.date))}`
                    : "No hay eventos programados por ahora."
                }
              />
              {isAdmin(user) ? (
                <StudioActionCard
                  href="/studio/admin"
                  title="Panel de administración"
                  description="Gestioná usuarios, eventos, actividades y el glosario."
                />
              ) : (
                <StudioActionCard
                  href="/studio/glossary/proposals"
                  title="Proponer un término"
                  description="¿Falta una palabra del club? Proponela para el glosario."
                />
              )}
              <StudioActionCard
                href={getStudioProfilePath()}
                title="Editar perfil"
                description="Actualizá tu nombre y nombre de usuario."
              />
            </div>

            <div className="mt-2 border-t border-border pt-4">
              <form action={logoutAction}>
                <LogoutButton />
              </form>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
