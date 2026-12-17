import type { Metadata } from "next";

import { BackLink } from "@/components/back-link";
import { requireAdmin } from "@/lib/guards";
import { createEventAction } from "./actions";
import { EventForm } from "../event-form";

export const metadata: Metadata = {
  title: "Nuevo evento | Club Lúdico",
};

export default async function NewEventPage() {
  await requireAdmin();

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-xl">
        <BackLink href="/studio/admin/events" label="Volver a eventos" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <h1 className="mt-2 text-3xl font-semibold">Crear evento</h1>
        <p className="mt-2 text-sm opacity-70">
          Completá los datos para publicar una nueva actividad en el club.
        </p>

        <div className="mt-8">
          <EventForm
            action={createEventAction}
            submitLabel="Crear evento"
            pendingLabel="Creando..."
            cancelHref="/studio/admin/events"
          />
        </div>
      </section>
    </main>
  );
}
