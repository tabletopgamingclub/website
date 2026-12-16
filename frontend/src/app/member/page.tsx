import type { Metadata } from "next";
import Link from "next/link";

import { requireSession } from "@/lib/guards";
import { isAdmin } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Panel de miembro | Club Lúdico",
};

const panelLinkClassName =
  "inline-block rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90";

export default async function MemberPanelPage() {
  const { user } = await requireSession();

  return (
    <main className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-5xl">
        <p className="text-sm uppercase tracking-wide opacity-60">Panel de miembro</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-3xl font-semibold">Hola, {user.name}</h1>
          <Link
            href="/profile"
            className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            Volver a mi perfil
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/member/activities" className={panelLinkClassName}>
            Mis actividades
          </Link>
          <Link href="/events" className={panelLinkClassName}>
            Próximos eventos
          </Link>
          {isAdmin(user) ? (
            <Link href="/admin" className={panelLinkClassName}>
              Panel de administración
            </Link>
          ) : null}
        </div>
      </section>
    </main>
  );
}
