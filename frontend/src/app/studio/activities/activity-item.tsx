"use client";

import { useActionState, useEffect, useState } from "react";

import type { Activity } from "@/lib/backend";
import {
  deleteActivityAction,
  updateActivityAction,
  type ActivityFormState,
  type DeleteActivityState,
} from "./actions";

const initialEditState: ActivityFormState = {};
const initialDeleteState: DeleteActivityState = {};

const inputClassName =
  "rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50";

const secondaryButtonClassName =
  "rounded-md border border-black/15 px-3 py-1 text-sm font-medium transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10";

interface EditActivityFormProps {
  activity: Activity;
  onSaved: () => void;
  onCancel: () => void;
}

function EditActivityForm({ activity, onSaved, onCancel }: EditActivityFormProps) {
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
          <p id={`title-${activity.id}-error`} className="text-sm text-red-600 dark:text-red-400">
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
          <p
            id={`description-${activity.id}-error`}
            className="text-sm text-red-600 dark:text-red-400"
          >
            {state.errors.description}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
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
  formattedDate: string;
}

export function ActivityItem({ activity, formattedDate }: ActivityItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteActivityAction,
    initialDeleteState,
  );

  return (
    <li className="rounded-xl border border-black/10 p-4 dark:border-white/15">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-medium">{activity.title}</h3>
            <p className="text-xs opacity-60">{formattedDate}</p>
          </div>
          {!isEditing ? (
            <p className="mt-2 text-sm whitespace-pre-line opacity-80">{activity.description}</p>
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
          onSaved={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      ) : null}

      {isConfirmingDelete ? (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/20">
          <p className="text-sm font-medium">¿Eliminar esta actividad?</p>
          <p className="mt-1 text-sm opacity-80">
            Esta acción no se puede deshacer. La actividad también desaparecerá de los eventos donde
            esté vinculada.
          </p>

          {deleteState.error ? (
            <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
              {deleteState.error}
            </p>
          ) : null}

          <form action={deleteAction} className="mt-3 flex items-center gap-3">
            <input type="hidden" name="activityId" value={activity.id} />
            <button
              type="submit"
              disabled={deletePending}
              className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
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
