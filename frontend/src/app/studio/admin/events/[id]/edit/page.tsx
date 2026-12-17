import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { getApiError } from "@/lib/api-errors";
import { getEventRequest, type EventDetail } from "@/lib/events";
import { requireAdmin } from "@/lib/guards";
import { updateEventAction } from "../../actions";
import { EventForm } from "../../event-form";

export const metadata: Metadata = {
  title: "Editar evento | Club Lúdico",
};

async function loadEvent(eventId: string): Promise<EventDetail> {
  try {
    return await getEventRequest(eventId);
  } catch (error) {
    if (getApiError(error)?.status === 404) {
      notFound();
    }

    throw error;
  }
}

export default async function EditEventPage({
  params,
}: PageProps<"/studio/admin/events/[id]/edit">) {
  const { id } = await params;
  await requireAdmin();
  const event = await loadEvent(id);

  const initialValues = {
    title: event.title,
    description: event.description ?? "",
    date: event.date.slice(0, 10),
  };

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-xl">
        <BackLink href="/studio/admin/events" label="Volver a eventos" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <h1 className="mt-2 text-3xl font-semibold">Editar evento</h1>
        <p className="mt-2 text-sm opacity-70">
          Modificá los datos de la próxima juntada. Los cambios se verán en el listado y en la vista
          pública.
        </p>

        <div className="mt-8">
          <EventForm
            action={updateEventAction}
            initialValues={initialValues}
            hiddenValues={{ eventId: event.id }}
            submitLabel="Guardar cambios"
            pendingLabel="Guardando..."
            cancelHref="/studio/admin/events"
          />
        </div>

        <p className="mt-6 text-sm">
          <Link
            href={`/events/${event.id}`}
            className="underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            Ver vista pública
          </Link>
        </p>
      </section>
    </main>
  );
}
