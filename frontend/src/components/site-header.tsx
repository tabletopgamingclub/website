import Link from "next/link";

import { getCurrentUser } from "@/lib/session";

const navLinkClassName =
  "inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const ctaLinkClassName =
  "inline-flex min-h-11 items-center rounded-md bg-foreground px-4 text-sm font-medium whitespace-nowrap text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-black/10 dark:border-white/15">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6"
      >
        <Link
          href="/"
          className="rounded-md text-base font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:text-lg"
        >
          Club Lúdico
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link href="/events" className={navLinkClassName}>
            Eventos
          </Link>
          <Link href="/glossary" className={navLinkClassName}>
            Glosario
          </Link>
          {user ? (
            <Link href="/studio" className={ctaLinkClassName}>
              Mi panel
            </Link>
          ) : (
            <Link href="/login" className={ctaLinkClassName}>
              Iniciar sesión
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
