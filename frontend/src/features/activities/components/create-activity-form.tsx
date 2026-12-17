"use client";

import { useActionState, useEffect } from "react";

import { GlossaryTermPicker } from "@/features/glossary/components/glossary-term-picker";
import type { GlossaryTermLink } from "@/lib/types";

import { createActivityAction, type CreateActivityFormState } from "../actions";

const initialState: CreateActivityFormState = {};

const inputClassName =
  "rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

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
          {pending ? "Creando..." : "Crear actividad"}
        </button>
      </div>
    </form>
  );
}
