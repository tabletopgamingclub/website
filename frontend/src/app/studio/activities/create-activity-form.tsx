"use client";

import { useActionState } from "react";

import { GlossaryTermPicker } from "@/components/glossary-term-picker";
import type { GlossaryTermLink } from "@/lib/types";

import { createActivityAction, type CreateActivityFormState } from "./actions";

const initialState: CreateActivityFormState = {};

const inputClassName =
  "rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary";

interface CreateActivityFormProps {
  glossaryTerms: GlossaryTermLink[];
}

export function CreateActivityForm({ glossaryTerms }: CreateActivityFormProps) {
  const [state, formAction, pending] = useActionState(createActivityAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium">
          Título
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={state.values?.title ?? ""}
          aria-invalid={state.errors?.title ? true : undefined}
          aria-describedby={state.errors?.title ? "title-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.title ? (
          <p id="title-error" className="text-sm text-danger">
            {state.errors.title}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium">
          Descripción
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          required
          defaultValue={state.values?.description ?? ""}
          aria-invalid={state.errors?.description ? true : undefined}
          aria-describedby={state.errors?.description ? "description-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.description ? (
          <p id="description-error" className="text-sm text-danger">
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

      {state.success ? (
        <p role="status" className="text-sm text-success">
          Actividad creada.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Creando..." : "Crear actividad"}
      </button>
    </form>
  );
}
