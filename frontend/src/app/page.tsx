import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getEventsRequest, type EventSummary } from "@/lib/backend";

const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeZone: "UTC",
});

async function loadPublicEvents(): Promise<EventSummary[]> {
  try {
    return await getEventsRequest();
  } catch {
    return [];
  }
}

export default async function Home() {
  const events = await loadPublicEvents();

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
        <section
          aria-labelledby="sobre-el-club"
          className="flex flex-col justify-center px-4 py-16 sm:px-6"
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

            <div className="mt-12 border-t border-black/10 pt-10 dark:border-white/15">
              <h2 className="text-2xl font-semibold tracking-tight">Próximos eventos</h2>

              {events.length === 0 ? (
                <p className="mt-4 text-sm opacity-70">No hay eventos disponibles.</p>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {events.map((event) => (
                    <article
                      key={event.id}
                      className="flex flex-col justify-between rounded-xl border border-black/10 p-5 shadow-sm dark:border-white/15"
                    >
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide opacity-60">
                          {eventDateFormatter.format(new Date(event.date))}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold">{event.title}</h3>
                        {event.description ? (
                          <p className="mt-2 text-sm leading-relaxed opacity-80">
                            {event.description}
                          </p>
                        ) : null}
                      </div>
                      <p className="mt-4 text-xs opacity-60">Organiza: {event.author.name}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}