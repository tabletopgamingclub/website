"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Modal } from "@/components/modal";
import type { EventDetail } from "@/features/events/api";
import { getStudioEventPath } from "@/lib/user-paths";
import { deleteEventAction, createEventAction, updateEventAction } from "../event-actions";
import { EventForm } from "./event-form";

type ActiveModal =
  | { type: "create" }
  | { type: "edit"; event: EventDetail }
  | { type: "delete"; event: EventDetail }
  | null;

interface EventsAdminTableProps {
  events: EventDetail[];
  initialCreateOpen?: boolean;
}

const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeZone: "UTC",
});
const createdAtFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

const primaryButtonClassName =
  "inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const controlClassName =
  "rounded-md px-1 text-sm underline underline-offset-4 opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function EventsAdminTable({ events, initialCreateOpen = false }: EventsAdminTableProps) {
  const router = useRouter();
  const [modal, setModal] = useState<ActiveModal>(initialCreateOpen ? { type: "create" } : null);
  const [status, setStatus] = useState<string | null>(null);

  function clearCreateParam() {
    if (initialCreateOpen) {
      router.replace("/studio/admin/events");
    }
  }

  function closeModal() {
    setModal(null);
    clearCreateParam();
  }

  function completeModal(message: string) {
    setModal(null);
    setStatus(message);
    clearCreateParam();
    router.refresh();
  }

  return (
    <>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold">Eventos</h1>
        <button
          type="button"
          onClick={() => {
            setStatus(null);
            setModal({ type: "create" });
          }}
          className={primaryButtonClassName}
        >
          Crear evento
        </button>
      </div>

      {status ? (
        <p
          role="status"
          className="mt-4 rounded-md border border-success/30 bg-success/10 p-3 text-sm text-success"
        >
          {status}
        </p>
      ) : null}

      {events.length === 0 ? (
        <p className="mt-8 text-sm opacity-70">Todavía no hay eventos creados.</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-border shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Fecha
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Título
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Descripción
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Anotados
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Creado por
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Creado el
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">{eventDateFormatter.format(new Date(event.date))}</td>
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/events/${event.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {event.title}
                    </Link>
                  </td>
                  <td className="max-w-xs px-4 py-3 opacity-80">{event.description ?? "—"}</td>
                  <td className="px-4 py-3">{event.attendeesCount}</td>
                  <td className="px-4 py-3">{event.author.name}</td>
                  <td className="px-4 py-3">
                    {createdAtFormatter.format(new Date(event.createdAt))}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setStatus(null);
                          setModal({ type: "edit", event });
                        }}
                        className={controlClassName}
                      >
                        Editar
                      </button>
                      <Link href={getStudioEventPath(event.id)} className={controlClassName}>
                        Actividades
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setStatus(null);
                          setModal({ type: "delete", event });
                        }}
                        className={`${controlClassName} text-danger opacity-80`}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.type === "create" ? (
        <Modal
          title="Crear evento"
          description="Completá los datos para publicar una nueva juntada en el club."
          onClose={closeModal}
          size="md"
        >
          <EventForm
            key="create-event"
            action={createEventAction}
            submitLabel="Crear evento"
            pendingLabel="Creando..."
            onCancel={closeModal}
            onSuccess={() => completeModal("Evento creado.")}
          />
        </Modal>
      ) : null}

      {modal?.type === "edit" ? (
        <Modal
          title="Editar evento"
          description="Los cambios se verán en el listado y en la vista pública."
          onClose={closeModal}
          size="md"
        >
          <EventForm
            key={`edit-event-${modal.event.id}`}
            action={updateEventAction}
            initialValues={{
              title: modal.event.title,
              description: modal.event.description ?? "",
              date: modal.event.date.slice(0, 10),
            }}
            hiddenValues={{ eventId: modal.event.id }}
            submitLabel="Guardar cambios"
            pendingLabel="Guardando..."
            onCancel={closeModal}
            onSuccess={() => completeModal("Evento actualizado.")}
          />
        </Modal>
      ) : null}

      {modal?.type === "delete" ? (
        <ConfirmDialog
          title="¿Eliminar el evento?"
          description={
            <>
              Se eliminará “{modal.event.title}” y sus vínculos con actividades. Las actividades no
              se borran.
            </>
          }
          confirmLabel="Eliminar"
          pendingLabel="Eliminando..."
          action={deleteEventAction}
          hiddenFields={{ eventId: modal.event.id }}
          onClose={closeModal}
          onSuccess={() => completeModal("Evento eliminado.")}
        />
      ) : null}
    </>
  );
}
