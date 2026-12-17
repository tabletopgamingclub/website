"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { GlossaryTermChips } from "@/features/glossary/components/glossary-term-chips";
import { Modal } from "@/components/modal";
import type { ActivityWithOwner, GlossaryTermLink } from "@/lib/types";
import { deleteActivityAction } from "@/features/activities/actions";
import { ActivityEditForm } from "@/features/activities/components/activity-edit-form";

type ActiveModal =
  | { type: "edit"; activity: ActivityWithOwner }
  | { type: "delete"; activity: ActivityWithOwner }
  | null;

interface AdminActivitiesListProps {
  activities: ActivityWithOwner[];
  glossaryTerms: GlossaryTermLink[];
}

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

const controlClassName =
  "inline-flex min-h-11 items-center rounded-md border border-border-strong px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function AdminActivitiesList({ activities, glossaryTerms }: AdminActivitiesListProps) {
  const router = useRouter();
  const [modal, setModal] = useState<ActiveModal>(null);
  const [status, setStatus] = useState<string | null>(null);

  function closeModal() {
    setModal(null);
  }

  function completeModal(message: string) {
    setModal(null);
    setStatus(message);
    router.refresh();
  }

  return (
    <>
      {status ? (
        <p
          role="status"
          className="mt-4 rounded-md border border-success/30 bg-success/10 p-3 text-sm text-success"
        >
          {status}
        </p>
      ) : null}

      <ul className="mt-8 flex flex-col gap-3">
        {activities.map((activity) => (
          <li key={activity.id} className="rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-medium">{activity.title}</h2>
                  <p className="text-xs opacity-70">
                    {dateFormatter.format(new Date(activity.createdAt))}
                  </p>
                </div>
                <p className="mt-1 text-xs opacity-70">
                  Propuesta por {activity.owner.name || activity.owner.username}
                </p>
                <p className="mt-2 text-sm whitespace-pre-line opacity-80">
                  {activity.description}
                </p>
                <GlossaryTermChips terms={activity.glossaryTerms} className="mt-3" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatus(null);
                    setModal({ type: "edit", activity });
                  }}
                  className={controlClassName}
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatus(null);
                    setModal({ type: "delete", activity });
                  }}
                  className={`${controlClassName} border-danger/40 text-danger hover:bg-danger/10`}
                >
                  Eliminar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {modal?.type === "edit" ? (
        <Modal
          title="Editar actividad"
          description={`Actividad propuesta por ${modal.activity.owner.name || modal.activity.owner.username}.`}
          onClose={closeModal}
          size="lg"
        >
          <ActivityEditForm
            key={`edit-activity-${modal.activity.id}`}
            activity={modal.activity}
            glossaryTerms={glossaryTerms}
            onCancel={closeModal}
            onSuccess={() => completeModal("Actividad actualizada.")}
          />
        </Modal>
      ) : null}

      {modal?.type === "delete" ? (
        <ConfirmDialog
          title="¿Eliminar esta actividad?"
          description={
            <>
              Se eliminará “{modal.activity.title}”. Esta acción no se puede deshacer y la actividad
              también desaparecerá de los eventos donde esté vinculada.
            </>
          }
          confirmLabel="Eliminar"
          pendingLabel="Eliminando..."
          action={deleteActivityAction}
          hiddenFields={{ activityId: modal.activity.id }}
          onClose={closeModal}
          onSuccess={() => completeModal("Actividad eliminada.")}
        />
      ) : null}
    </>
  );
}
