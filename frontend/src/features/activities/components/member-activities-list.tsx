"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { GlossaryTermChips } from "@/features/glossary/components/glossary-term-chips";
import { Modal } from "@/components/modal";
import type { Activity, GlossaryTermLink } from "@/lib/types";
import { deleteActivityAction } from "../actions";
import { ActivityEditForm } from "./activity-edit-form";
import { CreateActivityForm } from "./create-activity-form";

type ActiveModal =
  | { type: "create" }
  | { type: "edit"; activity: Activity }
  | { type: "delete"; activity: Activity }
  | null;

interface MemberActivitiesProps {
  activities: Activity[];
  glossaryTerms: GlossaryTermLink[];
  canCreate: boolean;
  initialCreateOpen?: boolean;
}

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

const primaryButtonClassName =
  "inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const controlClassName =
  "inline-flex min-h-11 items-center rounded-md border border-border-strong px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function MemberActivities({
  activities,
  glossaryTerms,
  canCreate,
  initialCreateOpen = false,
}: MemberActivitiesProps) {
  const router = useRouter();
  const [modal, setModal] = useState<ActiveModal>(
    initialCreateOpen && canCreate ? { type: "create" } : null,
  );
  const [status, setStatus] = useState<string | null>(null);

  function clearCreateParam() {
    if (initialCreateOpen) {
      router.replace("/studio/activities");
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">
          Actividades creadas
          <span className="ml-2 text-sm font-normal opacity-70">({activities.length})</span>
        </h2>
        {canCreate ? (
          <button
            type="button"
            onClick={() => {
              setStatus(null);
              setModal({ type: "create" });
            }}
            className={primaryButtonClassName}
          >
            Nueva actividad
          </button>
        ) : null}
      </div>

      {status ? (
        <p
          role="status"
          className="mt-4 rounded-md border border-success/30 bg-success/10 p-3 text-sm text-success"
        >
          {status}
        </p>
      ) : null}

      {activities.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-border-strong p-6">
          <p className="font-medium">Todavía no creaste ninguna actividad.</p>
          <p className="mt-1 text-sm opacity-70">
            {canCreate
              ? "Creá una propuesta para compartir en las próximas juntadas del club."
              : "Cuando termine la sanción vas a poder crear tu primera actividad."}
          </p>
          {canCreate ? (
            <button
              type="button"
              onClick={() => {
                setStatus(null);
                setModal({ type: "create" });
              }}
              className={`${primaryButtonClassName} mt-4`}
            >
              Crear mi primera actividad
            </button>
          ) : null}
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {activities.map((activity) => (
            <li
              key={activity.id}
              id={`actividad-${activity.id}`}
              className="scroll-mt-24 rounded-xl border border-border p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium">{activity.title}</h3>
                    <p className="text-xs opacity-70">
                      {dateFormatter.format(new Date(activity.createdAt))}
                    </p>
                  </div>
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
      )}

      {modal?.type === "create" ? (
        <Modal
          title="Crear una actividad"
          description="Completá los datos para sumar una actividad a tus próximas juntadas."
          onClose={closeModal}
          size="md"
        >
          <CreateActivityForm
            key="create-activity"
            glossaryTerms={glossaryTerms}
            onCancel={closeModal}
            onSuccess={() => completeModal("Actividad creada.")}
          />
        </Modal>
      ) : null}

      {modal?.type === "edit" ? (
        <Modal
          title="Editar actividad"
          description="Modificá el título, la descripción o los términos del glosario."
          onClose={closeModal}
          size="md"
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
