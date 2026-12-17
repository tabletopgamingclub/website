"use client";

import { useActionState, useEffect, useState } from "react";

import { GlossaryTermChips } from "@/components/glossary-term-chips";
import { GlossaryTermPicker } from "@/components/glossary-term-picker";
import type { Activity, GlossaryTermLink } from "@/lib/types";
import {
  deleteActivityAction,
  updateActivityAction,
  type ActivityFormState,
  type DeleteActivityState,
} from "./actions";

const initialEditState: ActivityFormState = {};
const initialDeleteState: DeleteActivityState = {};

const inputClassName =
  "rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary";

const secondaryButtonClassName =
  "rounded-md border border-border-strong px-3 py-1 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60";

interface EditActivityFormProps {
  activity: Activity;
  glossaryTerms: GlossaryTermLink[];
  onSaved: () => void;
  onCancel: () => void;
}

function EditActivityForm({ activity, glossaryTerms, onSaved, onCancel }: EditActivityFormProps) {
  const [state, formAction, pending] = useActionState(updateActivityAction, initialEditState);

  useEffect(() => {
    if (state.success) {
      onSaved();
    }
  }, [state.success, onSaved]);

  return (
    <form action={formAction} className="mt-4 flex flex-col gap-4" noValidate>
      <input type="hidden" name="activityId" value={activity.id} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`title-${activity.id}`} className="text-sm font-medium">
          Título
        </label>
        <input
          id={`title-${activity.id}`}
          name="title"
          type="text"
          required
          defaultValue={state.values?.title ?? activity.title}
          aria-invalid={state.errors?.title ? true : undefined}
          aria-describedby={state.errors?.title ? `title-${activity.id}-error` : undefined}
          className={inputClassName}
        />
        {state.errors?.title ? (
          <p id={`title-${activity.id}-error`} className="text-sm text-danger">
            {state.errors.title}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`description-${activity.id}`} className="text-sm font-medium">
          Descripción
        </label>
        <textarea
          id={`description-${activity.id}`}
          name="description"
          rows={4}
          required
          defaultValue={state.values?.description ?? activity.description}
          aria-invalid={state.errors?.description ? true : undefined}
          aria-describedby={
            state.errors?.description ? `description-${activity.id}-error` : undefined
          }
          className={inputClassName}
        />
        {state.errors?.description ? (
          <p id={`description-${activity.id}-error`} className="text-sm text-danger">
            {state.errors.description}
          </p>
        ) : null}
      </div>

      <GlossaryTermPicker
        idPrefix={`activity-${activity.id}`}
        terms={glossaryTerms}
        selectedIds={state.values?.glossaryTermIds ?? activity.glossaryTerms.map((term) => term.id)}
        error={state.errors?.glossaryTermIds}
      />

      {state.message ? (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Guardando..." : "Guardar cambios"}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButtonClassName}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

interface ActivityItemProps {
  activity: Activity;
  glossaryTerms: GlossaryTermLink[];
  formattedDate: string;
  ownerName?: string;
}

export function ActivityItem({
  activity,
  glossaryTerms,
  formattedDate,
  ownerName,
}: ActivityItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteActivityAction,
    initialDeleteState,
  );

  return (
    <li className="rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-medium">{activity.title}</h3>
            <p className="text-xs opacity-70">{formattedDate}</p>
          </div>
          {ownerName ? <p className="mt-1 text-xs opacity-70">Propuesta por {ownerName}</p> : null}
          {!isEditing ? (
            <>
              <p className="mt-2 text-sm whitespace-pre-line opacity-80">{activity.description}</p>
              <GlossaryTermChips terms={activity.glossaryTerms} className="mt-3" />
            </>
          ) : null}
        </div>

        {!isEditing ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsConfirmingDelete(false);
                setIsEditing(true);
              }}
              className={secondaryButtonClassName}
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setIsConfirmingDelete((value) => !value);
              }}
              className={secondaryButtonClassName}
            >
              Eliminar
            </button>
          </div>
        ) : null}
      </div>

      {isEditing ? (
        <EditActivityForm
          activity={activity}
          glossaryTerms={glossaryTerms}
          onSaved={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      ) : null}

      {isConfirmingDelete ? (
        <div className="mt-4 rounded-lg border border-danger/30 bg-danger/10 p-4">
          <p className="text-sm font-medium">¿Eliminar esta actividad?</p>
          <p className="mt-1 text-sm opacity-80">
            Esta acción no se puede deshacer. La actividad también desaparecerá de los eventos donde
            esté vinculada.
          </p>

          {deleteState.error ? (
            <p role="alert" className="mt-2 text-sm text-danger">
              {deleteState.error}
            </p>
          ) : null}

          <form action={deleteAction} className="mt-3 flex items-center gap-3">
            <input type="hidden" name="activityId" value={activity.id} />
            <button
              type="submit"
              disabled={deletePending}
              className="rounded-md bg-danger px-4 py-2 text-sm font-medium text-danger-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deletePending ? "Eliminando..." : "Sí, eliminar"}
            </button>
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(false)}
              className={secondaryButtonClassName}
            >
              Cancelar
            </button>
          </form>
        </div>
      ) : null}
    </li>
  );
}
