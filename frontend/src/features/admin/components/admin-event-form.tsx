"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { inputClassName } from "@/components/ui/input";
import { useActionState, useEffect } from "react";

import type { EventFormState } from "../event-form-state";

export type AdminEventFormAction = (
  previousState: EventFormState,
  formData: FormData,
) => Promise<EventFormState>;

interface AdminEventFormProps {
  action: AdminEventFormAction;
  initialValues?: EventFormState["values"];
  hiddenValues?: Record<string, string>;
  submitLabel: string;
  pendingLabel: string;
  onCancel: () => void;
  onSuccess: () => void;
}

export function AdminEventForm({
  action,
  initialValues,
  hiddenValues,
  submitLabel,
  pendingLabel,
  onCancel,
  onSuccess,
}: AdminEventFormProps) {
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

      {state.message ? <Alert>{state.message}</Alert> : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
