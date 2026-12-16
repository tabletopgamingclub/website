"use client";

import { useActionState, useEffect } from "react";

import type { GlossaryTerm } from "@/lib/glossary";
import { updateGlossaryTermAction, type GlossaryEditState } from "./actions";

const initialState: GlossaryEditState = {};

const inputClassName =
  "rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50";

interface GlossaryEditFormProps {
  term: GlossaryTerm;
  onCancel: () => void;
  onSaved: () => void;
}

export function GlossaryEditForm({ term, onCancel, onSaved }: Readonly<GlossaryEditFormProps>) {
  const [state, formAction, pending] = useActionState(updateGlossaryTermAction, initialState);

  useEffect(() => {
    if (state.success) {
      onSaved();
    }
  }, [state.success, onSaved]);

  return (
    <form action={formAction} className="mt-3 flex flex-col gap-4" noValidate>
      <input type="hidden" name="id" defaultValue={term.id} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`term-${term.id}`} className="text-sm font-medium">
          Término
        </label>
        <input
          id={`term-${term.id}`}
          name="term"
          type="text"
          autoComplete="off"
          maxLength={100}
          required
          defaultValue={state.values?.term ?? term.term}
          aria-invalid={state.errors?.term ? true : undefined}
          aria-describedby={state.errors?.term ? `term-${term.id}-error` : undefined}
          className={inputClassName}
        />
        {state.errors?.term ? (
          <p id={`term-${term.id}-error`} className="text-sm text-red-600 dark:text-red-400">
            {state.errors.term}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`definition-${term.id}`} className="text-sm font-medium">
          Definición
        </label>
        <textarea
          id={`definition-${term.id}`}
          name="definition"
          rows={3}
          maxLength={2000}
          required
          defaultValue={state.values?.definition ?? term.definition}
          aria-invalid={state.errors?.definition ? true : undefined}
          aria-describedby={state.errors?.definition ? `definition-${term.id}-error` : undefined}
          className={`${inputClassName} resize-y`}
        />
        {state.errors?.definition ? (
          <p id={`definition-${term.id}-error`} className="text-sm text-red-600 dark:text-red-400">
            {state.errors.definition}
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
          {pending ? "Guardando..." : "Guardar"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
