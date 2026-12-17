"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { inputClassName } from "@/components/ui/input";
import { useActionState, useEffect } from "react";

import { GlossaryTermPicker } from "@/features/glossary/components/glossary-term-picker";
import type { Activity, GlossaryTermLink } from "@/lib/types";
import { updateActivityAction, type ActivityFormState } from "../actions";

const initialEditState: ActivityFormState = {};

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

      {state.message ? <Alert>{state.message}</Alert> : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}
