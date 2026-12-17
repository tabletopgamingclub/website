"use client";

import Link from "next/link";
import { useActionState } from "react";

import type { EventFormState } from "./event-form-state";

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
  cancelHref: string;
}

const inputClassName =
  "rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50";

export function EventForm({
  action,
  initialValues,
  hiddenValues,
  submitLabel,
  pendingLabel,
  cancelHref,
}: EventFormProps) {
  const initialState: EventFormState = { values: initialValues };
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {Object.entries(hiddenValues ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium">
          Título
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={state.values?.title ?? initialValues?.title ?? ""}
          aria-invalid={state.errors?.title ? true : undefined}
          aria-describedby={state.errors?.title ? "title-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.title ? (
          <p id="title-error" className="text-sm text-red-600 dark:text-red-400">
            {state.errors.title}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción (opcional)
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={state.values?.description ?? initialValues?.description ?? ""}
          aria-invalid={state.errors?.description ? true : undefined}
          aria-describedby={state.errors?.description ? "description-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.description ? (
          <p id="description-error" className="text-sm text-red-600 dark:text-red-400">
            {state.errors.description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="date" className="text-sm font-medium">
          Fecha
        </label>
        <input
          id="date"
          name="date"
          type="date"
          required
          defaultValue={state.values?.date ?? initialValues?.date ?? ""}
          aria-invalid={state.errors?.date ? true : undefined}
          aria-describedby={state.errors?.date ? "date-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.date ? (
          <p id="date-error" className="text-sm text-red-600 dark:text-red-400">
            {state.errors.date}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      ) : null}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? pendingLabel : submitLabel}
        </button>
        <Link
          href={cancelHref}
          className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
