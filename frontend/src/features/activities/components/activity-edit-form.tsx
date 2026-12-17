"use client";

import { useActionState, useEffect } from "react";

import { GlossaryTermPicker } from "@/features/glossary/components/glossary-term-picker";
import type { Activity, GlossaryTermLink } from "@/lib/types";
import { updateActivityAction, type ActivityFormState } from "../actions";

const initialEditState: ActivityFormState = {};

const inputClassName =
  "rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

interface ActivityEditFormProps {
  activity: Activity;
  glossaryTerms: GlossaryTermLink[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function ActivityEditForm({
  activity,
  glossaryTerms,
  onSuccess,
  onCancel,
}: ActivityEditFormProps) {
  const [state, formAction, pending] = useActionState(updateActivityAction, initialEditState);

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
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
          data-modal-autofocus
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
          className={`${inputClassName} resize-y`}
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

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
