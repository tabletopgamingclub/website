import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only rounded-md bg-foreground px-4 py-2 text-background focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-10"
      >
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido" className="flex flex-1 flex-col">
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-4 py-16 sm:px-6">
          <h1 className="text-3xl font-semibold">Club Lúdico</h1>
          <p className="max-w-2xl text-lg opacity-70">
            Un lugar para compartir juegos de mesa, conocer gente y organizar actividades del club.
          </p>
        </section>
      </main>
    </>
  );
}
