"use client";

import { Alert, EmptyState } from "@/components/ui/feedback";
import { Button, ButtonLink } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Modal } from "@/components/modal";
import type { EventDetail } from "@/features/events/api";
import { getStudioEventPath } from "@/lib/user-paths";
import { deleteEventAction, createEventAction, updateEventAction } from "../event-actions";
import { AdminEventForm } from "./admin-event-form";

type ActiveModal =
  | { type: "create" }
  | { type: "edit"; event: EventDetail }
  | { type: "delete"; event: EventDetail }
  | null;

interface AdminEventsTableProps {
  events: EventDetail[];
  initialCreateOpen?: boolean;
}

const eventDateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeZone: "UTC",
});
const createdAtFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

export function AdminEventsTable({ events, initialCreateOpen = false }: AdminEventsTableProps) {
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
        <Button
          type="button"
          onClick={() => {
            setStatus(null);
            setModal({ type: "create" });
          }}
        >
          Crear evento
        </Button>
      </div>

      {status ? (
        <Alert tone="success" className="mt-4">
          {status}
        </Alert>
      ) : null}

      {events.length === 0 ? (
        <EmptyState className="mt-8" title="Todavía no hay eventos creados." />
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
                      <Button
                        type="button"
                        variant="text"
                        onClick={() => {
                          setStatus(null);
                          setModal({ type: "edit", event });
                        }}
                      >
                        Editar
                      </Button>
                      <ButtonLink href={getStudioEventPath(event.id)} variant="text">
                        Actividades
                      </ButtonLink>
                      <Button
                        type="button"
                        variant="text"
                        className="text-danger"
                        onClick={() => {
                          setStatus(null);
                          setModal({ type: "delete", event });
                        }}
                      >
                        Eliminar
                      </Button>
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
          <AdminEventForm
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
          <AdminEventForm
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
