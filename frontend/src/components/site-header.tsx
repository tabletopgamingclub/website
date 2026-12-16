import Link from "next/link";

export function SiteHeader() {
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
          <Link
            href="/events"
            className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Eventos
          </Link>
          <Link
            href="/glossary"
            className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Glosario
          </Link>
          <Link
            href="/studio"
            className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Mi panel
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-md bg-foreground px-4 text-sm font-medium whitespace-nowrap text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Iniciar sesión
          </Link>
        </div>
      </nav>
    </header>
  );
}
