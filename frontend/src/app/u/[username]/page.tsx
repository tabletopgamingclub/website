import type { Metadata } from "next";
import Link from "next/link";

import { requireOwnPanel } from "@/lib/guards";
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
  "inline-block rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90";

const secondaryLinkClassName =
  "inline-block rounded-md border border-black/15 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10";

export default async function UserPanelPage({ params }: PageProps<"/u/[username]">) {
  const { username } = await params;
  const { user } = await requireOwnPanel(username);

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <section className="w-full max-w-md rounded-xl border border-black/10 p-6 shadow-sm dark:border-white/15">
        <p className="text-sm uppercase tracking-wide opacity-60">Mi panel</p>
        <h1 className="mt-2 text-3xl font-semibold">Hola, {user.name}</h1>
        <p className="mt-2 text-sm opacity-70">Usuario: {user.username}</p>
        <p className="mt-1 text-sm opacity-70">Rol: {ROLE_LABELS[user.role]}</p>

        {user.activePenalty ? (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-900 dark:border-red-400/30 dark:bg-red-950/40 dark:text-red-200"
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
          <Link href={getUserActivitiesPath(user.username)} className={panelLinkClassName}>
            Mis actividades
          </Link>
          <Link href="/events" className={secondaryLinkClassName}>
            Próximos eventos
          </Link>
          {isAdmin(user) ? (
            <Link href="/admin" className={secondaryLinkClassName}>
              Panel de administración
            </Link>
          ) : null}
        </div>

        <div className="mt-6 border-t border-black/10 pt-6 dark:border-white/15">
          <EditProfileSection name={user.name} username={user.username} />
        </div>

        <div className="mt-8 flex items-center gap-4">
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-md border border-black/15 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
            >
              Cerrar sesión
            </button>
          </form>
          <Link
            href="/"
            className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  );
}
