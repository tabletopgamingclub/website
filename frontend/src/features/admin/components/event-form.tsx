"use client";

import { useActionState, useEffect } from "react";

import type { EventFormState } from "../event-form-state";

export type EventFormAction = (
  previousState: EventFormState,
  formData: FormData,
) => Promise<EventFormState>;

interface EventFormProps {
  action: EventFormAction;
  initialValues?: EventFormState["values"];
  hiddenValues?: Record<string, string>;
  submitLabel: string;
  pendingLabel: string;
  onCancel: () => void;
  onSuccess: () => void;
}

const inputClassName =
  "rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function EventForm({
  action,
  initialValues,
  hiddenValues,
  submitLabel,
  pendingLabel,
  onCancel,
  onSuccess,
}: EventFormProps) {
  const initialState: EventFormState = { values: initialValues };
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {Object.entries(hiddenValues ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="event-title" className="text-sm font-medium">
          Título
        </label>
        <input
          id="event-title"
          name="title"
          type="text"
          required
          defaultValue={state.values?.title ?? initialValues?.title ?? ""}
          aria-invalid={state.errors?.title ? true : undefined}
          aria-describedby={state.errors?.title ? "event-title-error" : undefined}
          className={inputClassName}
          data-modal-autofocus
        />
        {state.errors?.title ? (
          <p id="event-title-error" className="text-sm text-danger">
            {state.errors.title}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="event-description" className="text-sm font-medium">
          Descripción (opcional)
        </label>
        <textarea
          id="event-description"
          name="description"
          rows={4}
          defaultValue={state.values?.description ?? initialValues?.description ?? ""}
          aria-invalid={state.errors?.description ? true : undefined}
          aria-describedby={state.errors?.description ? "event-description-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.description ? (
          <p id="event-description-error" className="text-sm text-danger">
            {state.errors.description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="event-date" className="text-sm font-medium">
          Fecha
        </label>
        <input
          id="event-date"
          name="date"
          type="date"
          required
          defaultValue={state.values?.date ?? initialValues?.date ?? ""}
          aria-invalid={state.errors?.date ? true : undefined}
          aria-describedby={state.errors?.date ? "event-date-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.date ? (
          <p id="event-date-error" className="text-sm text-danger">
            {state.errors.date}
          </p>
        ) : null}
      </div>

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
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
