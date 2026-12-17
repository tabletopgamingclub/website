import Image from "next/image";
import Link from "next/link";

import { logoutAction } from "@/features/auth/actions";
import { getCurrentUser } from "@/features/auth/session";
import { STUDIO_PATH } from "@/lib/user-paths";
import { SessionNav } from "./session-nav";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinkClassName =
  "inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b-4 border-brand bg-background/95 backdrop-blur">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6"
      >
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md text-base font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-lg"
        >
          <Image
            src="/brand/clu-logo.png"
            alt=""
            width={40}
            height={40}
            priority
            className="size-9 sm:size-10"
          />
          <span className="sr-only sm:not-sr-only">Club Lúdico</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link href="/events" className={navLinkClassName}>
            Eventos
          </Link>
          <Link href="/glossary" className={navLinkClassName}>
            Glosario
          </Link>
          <ThemeToggle />
          <SessionNav
            user={user ? { name: user.name } : null}
            panelHref={STUDIO_PATH}
            logoutAction={logoutAction}
          />
        </div>
      </nav>
    </header>
  );
}
