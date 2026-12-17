"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { inputClassName } from "@/components/ui/input";
import { useActionState, useEffect } from "react";

import { GlossaryTermPicker } from "@/features/glossary/components/glossary-term-picker";
import type { GlossaryTermLink } from "@/lib/types";

import { createActivityAction, type CreateActivityFormState } from "../actions";

const initialState: CreateActivityFormState = {};

interface CreateActivityFormProps {
  glossaryTerms: GlossaryTermLink[];
  onCancel: () => void;
  onSuccess: () => void;
}

export function CreateActivityForm({
  glossaryTerms,
  onCancel,
  onSuccess,
}: CreateActivityFormProps) {
  const [state, formAction, pending] = useActionState(createActivityAction, initialState);

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="activity-title" className="text-sm font-medium">
          Título
        </label>
        <input
          id="activity-title"
          name="title"
          type="text"
          required
          defaultValue={state.values?.title ?? ""}
          aria-invalid={state.errors?.title ? true : undefined}
          aria-describedby={state.errors?.title ? "activity-title-error" : undefined}
          className={inputClassName}
          data-modal-autofocus
        />
        {state.errors?.title ? (
          <p id="activity-title-error" className="text-sm text-danger">
            {state.errors.title}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="activity-description" className="text-sm font-medium">
          Descripción
        </label>
        <textarea
          id="activity-description"
          name="description"
          rows={4}
          required
          defaultValue={state.values?.description ?? ""}
          aria-invalid={state.errors?.description ? true : undefined}
          aria-describedby={state.errors?.description ? "activity-description-error" : undefined}
          className={`${inputClassName} resize-y`}
        />
        {state.errors?.description ? (
          <p id="activity-description-error" className="text-sm text-danger">
            {state.errors.description}
          </p>
        ) : null}
      </div>

      <GlossaryTermPicker
        idPrefix="new-activity"
        terms={glossaryTerms}
        selectedIds={state.values?.glossaryTermIds ?? []}
        error={state.errors?.glossaryTermIds}
      />

      {state.message ? <Alert>{state.message}</Alert> : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Creando..." : "Crear actividad"}
        </Button>
      </div>
    </form>
  );
}
