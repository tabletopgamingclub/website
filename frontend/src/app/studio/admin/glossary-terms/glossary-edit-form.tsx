"use client";

import { useActionState, useEffect } from "react";

import { GlossaryCategorySelect } from "@/components/glossary-category-select";
import type { GlossaryCategoryRef, GlossaryTerm } from "@/lib/types";
import { updateGlossaryTermAction, type GlossaryEditState } from "./actions";

const initialState: GlossaryEditState = {};

const inputClassName =
  "rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary";

interface GlossaryEditFormProps {
  term: GlossaryTerm;
  categories: GlossaryCategoryRef[];
  onCancel: () => void;
  onSaved: () => void;
}

export function GlossaryEditForm({
  term,
  categories,
  onCancel,
  onSaved,
}: Readonly<GlossaryEditFormProps>) {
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
          <p id={`term-${term.id}-error`} className="text-sm text-danger">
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
          <p id={`definition-${term.id}-error`} className="text-sm text-danger">
            {state.errors.definition}
          </p>
        ) : null}
      </div>

      <GlossaryCategorySelect
        id={`categoryId-${term.id}`}
        categories={categories}
        defaultValue={state.values?.categoryId ?? term.category?.id ?? ""}
        error={state.errors?.categoryId}
        className={`${inputClassName} bg-background`}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`externalUrl-${term.id}`} className="text-sm font-medium">
          Enlace externo <span className="font-normal opacity-70">(opcional)</span>
        </label>
        <input
          id={`externalUrl-${term.id}`}
          name="externalUrl"
          type="url"
          inputMode="url"
          autoComplete="off"
          maxLength={500}
          placeholder="https://"
          defaultValue={state.values?.externalUrl ?? term.externalUrl ?? ""}
          aria-invalid={state.errors?.externalUrl ? true : undefined}
          aria-describedby={state.errors?.externalUrl ? `externalUrl-${term.id}-error` : undefined}
          className={inputClassName}
        />
        {state.errors?.externalUrl ? (
          <p id={`externalUrl-${term.id}-error`} className="text-sm text-danger">
            {state.errors.externalUrl}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      ) : null}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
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
