import type { Metadata } from "next";
import Link from "next/link";

import { BackLink } from "@/components/back-link";
import { StudioActionCard } from "@/components/studio-action-card";
import { getAllActivitiesRequest } from "@/features/activities/api";
import { getAdminUsersRequest } from "@/features/admin/api";
import { getEventsRequest } from "@/features/events/api";
import { getGlossaryProposalsRequest, getGlossaryTermsRequest } from "@/features/glossary/api";
import { getGlossaryCategoriesRequest } from "@/features/glossary/api";
import { requireAdmin } from "@/features/auth/guards";
import { ROLE_LABELS } from "@/lib/roles";
import { STUDIO_PATH } from "@/lib/user-paths";
import { ButtonLink } from "@/components/ui/button";
import { getPresenceRequest, type OnlineUser } from "@/features/realtime/api";
import { OnlineUsersPanel } from "@/features/realtime/components/online-users-panel";
import { Alert } from "@/components/ui/feedback";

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

async function loadOnlineUsers(token: string): Promise<OnlineUser[] | null> {
  try {
    const presence = await getPresenceRequest(token);

    return presence.users;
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
    onlineUsers,
  ] = await Promise.all([
    loadTotal(() => getAdminUsersRequest(token, { limit: 1, status: "APPROVED" })),
    loadTotal(() => getAdminUsersRequest(token, { limit: 1, status: "PENDING" })),
    loadTotal(() => getEventsRequest(token, { limit: 1 })),
    loadTotal(() => getAllActivitiesRequest(token, { limit: 1 })),
    loadTotal(() => getGlossaryTermsRequest({ limit: 1 })),
    loadTotal(() => getGlossaryProposalsRequest(token, { limit: 1 })),
    loadCategoriesTotal(),
    loadOnlineUsers(token),
  ]);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <div className="flex w-full max-w-4xl flex-col gap-8">
        <div>
          <BackLink href={STUDIO_PATH} label="Volver a mi panel" />
          <div className="mt-4">
            <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
            <h1 className="mt-2 text-3xl font-semibold">Hola, {user.name}</h1>
            <p className="mt-2 text-sm opacity-70">
              @{user.username} · {ROLE_LABELS[user.role]}
            </p>
          </div>
        </div>

        {pendingTotal !== null && pendingTotal > 0 ? (
          <Alert tone="warning">
            {pendingTotal === 1
              ? "Hay 1 solicitud de alta pendiente."
              : `Hay ${pendingTotal} solicitudes de alta pendientes.`}{" "}
            <Link
              href="/studio/admin/users#solicitudes"
              className="font-medium underline underline-offset-4"
            >
              Revisarlas
            </Link>
          </Alert>
        ) : null}

        {proposalsTotal !== null && proposalsTotal > 0 ? (
          <Alert tone="warning">
            {proposalsTotal === 1
              ? "Hay 1 término propuesto para el glosario."
              : `Hay ${proposalsTotal} términos propuestos para el glosario.`}{" "}
            <Link
              href="/studio/admin/glossary#propuestas"
              className="font-medium underline underline-offset-4"
            >
              Revisarlos
            </Link>
          </Alert>
        ) : null}

        <OnlineUsersPanel initialUsers={onlineUsers} />

        <section aria-labelledby="acciones-rapidas">
          <h2 id="acciones-rapidas" className="text-lg font-semibold">
            Acciones rápidas
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href="/studio/admin/events?crear=1">Crear evento</ButtonLink>
            <ButtonLink href="/studio/admin/glossary?crear=1" variant="secondary">
              Agregar término
            </ButtonLink>
            <ButtonLink href="/studio/admin/glossary-categories?crear=1" variant="secondary">
              Nueva categoría
            </ButtonLink>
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
