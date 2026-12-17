import type { Metadata } from "next";
import Link from "next/link";

import { BackLink } from "@/components/back-link";
import { requireSession } from "@/lib/guards";
import { isAdmin, ROLE_LABELS } from "@/lib/roles";
import { getUserActivitiesPath } from "@/lib/user-paths";
import { logoutAction } from "./actions";
import { EditProfileSection } from "./edit-profile-form";

export const metadata: Metadata = {
  title: "Mi panel | Club Lúdico",
};

const penaltyDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeStyle: "short",
});

const panelLinkClassName =
  "inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90";

const secondaryLinkClassName =
  "inline-block rounded-md border border-border-strong px-4 py-2 text-sm font-medium transition-colors hover:bg-muted";

export default async function UserPanelPage() {
  const { user } = await requireSession();

  return (
    <main id="contenido" className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <BackLink href="/" label="Volver al inicio" className="mb-4" />
        <section className="w-full max-w-md rounded-xl border border-border p-6 shadow-sm">
          <p className="text-sm uppercase tracking-wide opacity-70">Mi panel</p>
          <h1 className="mt-2 text-3xl font-semibold">Hola, {user.name}</h1>
          <p className="mt-2 text-sm opacity-70">Usuario: {user.username}</p>
          <p className="mt-1 text-sm opacity-70">Rol: {ROLE_LABELS[user.role]}</p>

          {user.activePenalty ? (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-danger/30 bg-danger/10 p-4 text-sm text-danger"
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

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={getUserActivitiesPath()} className={panelLinkClassName}>
              Mis actividades
            </Link>
            <Link href="/events" className={secondaryLinkClassName}>
              Próximos eventos
            </Link>
            {isAdmin(user) ? (
              <Link href="/studio/admin" className={secondaryLinkClassName}>
                Panel de administración
              </Link>
            ) : (
              <Link href="/studio/glossary/proposals" className={secondaryLinkClassName}>
                Proponer un término
              </Link>
            )}
          </div>

          <div className="mt-6 border-t border-border pt-6">
            <EditProfileSection name={user.name} username={user.username} />
          </div>

          <div className="mt-8 flex items-center gap-4">
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-md border border-border-strong px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
