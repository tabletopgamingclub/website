import type { Metadata } from "next";
import Link from "next/link";

import { BackLink } from "@/components/back-link";
import { StudioActionCard } from "@/components/studio-action-card";
import { getAllActivitiesRequest } from "@/features/activities/api";
import { getAdminUsersRequest } from "@/features/admin/api";
import { getEventsRequest } from "@/features/events/api";
import { getGlossaryProposalsRequest, getGlossaryTermsRequest } from "@/features/glossary/api";
import { getGlossaryCategoriesRequest } from "@/features/glossary/categories-api";
import { requireAdmin } from "@/lib/guards";
import { ROLE_LABELS } from "@/lib/roles";
import { getUserPanelPath } from "@/lib/user-paths";

export const metadata: Metadata = {
  title: "Panel de administración | Club Lúdico",
};

async function loadTotal(
  load: () => Promise<{ pagination: { total: number } }>,
): Promise<number | null> {
  try {
    const result = await load();

    return result.pagination.total;
  } catch {
    return null;
  }
}

async function loadCategoriesTotal(): Promise<number | null> {
  try {
    const categories = await getGlossaryCategoriesRequest();

    return categories.length;
  } catch {
    return null;
  }
}

function formatCount(count: number | null, singular: string, plural: string): string | null {
  if (count === null) {
    return null;
  }

  return `${count} ${count === 1 ? singular : plural}`;
}

function joinMeta(...parts: Array<string | null>): string | undefined {
  const available = parts.filter((part): part is string => Boolean(part));

  return available.length > 0 ? available.join(" · ") : undefined;
}

const secondaryLinkClassName =
  "inline-flex min-h-11 items-center rounded-md border border-border-strong px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const primaryLinkClassName =
  "inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default async function AdminDashboardPage() {
  const { token, user } = await requireAdmin();
  const [
    usersTotal,
    pendingTotal,
    eventsTotal,
    activitiesTotal,
    termsTotal,
    proposalsTotal,
    categoriesTotal,
  ] = await Promise.all([
    loadTotal(() => getAdminUsersRequest(token, { limit: 1, status: "APPROVED" })),
    loadTotal(() => getAdminUsersRequest(token, { limit: 1, status: "PENDING" })),
    loadTotal(() => getEventsRequest(token, { limit: 1 })),
    loadTotal(() => getAllActivitiesRequest(token, { limit: 1 })),
    loadTotal(() => getGlossaryTermsRequest({ limit: 1 })),
    loadTotal(() => getGlossaryProposalsRequest(token, { limit: 1 })),
    loadCategoriesTotal(),
  ]);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <div className="flex w-full max-w-4xl flex-col gap-8">
        <div>
          <BackLink href={getUserPanelPath()} label="Volver a mi panel" />
          <div className="mt-4">
            <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
            <h1 className="mt-2 text-3xl font-semibold">Hola, {user.name}</h1>
            <p className="mt-2 text-sm opacity-70">
              @{user.username} · {ROLE_LABELS[user.role]}
            </p>
          </div>
        </div>

        {pendingTotal !== null && pendingTotal > 0 ? (
          <p className="rounded-lg border border-warning bg-warning/25 p-4 text-sm">
            {pendingTotal === 1
              ? "Hay 1 solicitud de alta pendiente."
              : `Hay ${pendingTotal} solicitudes de alta pendientes.`}{" "}
            <Link
              href="/studio/admin/users#solicitudes"
              className="font-medium underline underline-offset-4"
            >
              Revisarlas
            </Link>
          </p>
        ) : null}

        {proposalsTotal !== null && proposalsTotal > 0 ? (
          <p className="rounded-lg border border-warning bg-warning/25 p-4 text-sm">
            {proposalsTotal === 1
              ? "Hay 1 término propuesto para el glosario."
              : `Hay ${proposalsTotal} términos propuestos para el glosario.`}{" "}
            <Link
              href="/studio/admin/glossary#propuestas"
              className="font-medium underline underline-offset-4"
            >
              Revisarlos
            </Link>
          </p>
        ) : null}

        <section aria-labelledby="acciones-rapidas">
          <h2 id="acciones-rapidas" className="text-lg font-semibold">
            Acciones rápidas
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/studio/admin/events?crear=1" className={primaryLinkClassName}>
              Crear evento
            </Link>
            <Link href="/studio/admin/glossary?crear=1" className={secondaryLinkClassName}>
              Agregar término
            </Link>
            <Link
              href="/studio/admin/glossary-categories?crear=1"
              className={secondaryLinkClassName}
            >
              Nueva categoría
            </Link>
          </div>
        </section>

        <section aria-labelledby="opciones-admin">
          <h2 id="opciones-admin" className="text-lg font-semibold">
            Opciones
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <StudioActionCard
              href="/studio/admin/users"
              title="Usuarios y solicitudes"
              description="Aprobá altas, cambiá roles y gestioná sanciones."
              meta={joinMeta(
                formatCount(usersTotal, "usuario", "usuarios"),
                pendingTotal !== null && pendingTotal > 0
                  ? `${pendingTotal} ${pendingTotal === 1 ? "pendiente" : "pendientes"}`
                  : null,
              )}
            />
            <StudioActionCard
              href="/studio/admin/events"
              title="Eventos"
              description="Creá, editá y eliminá las próximas juntadas."
              meta={formatCount(eventsTotal, "evento", "eventos") ?? undefined}
            />
            <StudioActionCard
              href="/studio/admin/activities"
              title="Actividades"
              description="Revisá y moderá las actividades propuestas por miembros."
              meta={formatCount(activitiesTotal, "actividad", "actividades") ?? undefined}
            />
            <StudioActionCard
              href="/studio/admin/glossary"
              title="Glosario"
              description="Administrá términos y revisá las propuestas pendientes."
              meta={
                joinMeta(
                  formatCount(termsTotal, "término", "términos"),
                  proposalsTotal !== null && proposalsTotal > 0
                    ? `${proposalsTotal} ${proposalsTotal === 1 ? "propuesta" : "propuestas"}`
                    : null,
                ) ?? undefined
              }
            />
            <StudioActionCard
              href="/studio/admin/glossary-categories"
              title="Categorías"
              description="Organizá los términos del glosario por categoría."
              meta={formatCount(categoriesTotal, "categoría", "categorías") ?? undefined}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
