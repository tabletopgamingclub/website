import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-10"
      >
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido" className="flex flex-1 flex-col">
        <section
          aria-labelledby="sobre-el-club"
          className="flex flex-1 items-center px-4 py-16 sm:px-6"
        >
          <div className="mx-auto w-full max-w-5xl">
            <h1
              id="sobre-el-club"
              className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
            >
              Club Lúdico
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed opacity-70">
              El Club Lúdico es un espacio para compartir juegos de mesa, organizar actividades y
              conocer gente con los mismos intereses. Sumate a las próximas juntadas y formá parte
              de la comunidad.
            </p>
            <Link
              href="/events"
              className="mt-6 inline-flex min-h-11 w-fit items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Ver eventos
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
