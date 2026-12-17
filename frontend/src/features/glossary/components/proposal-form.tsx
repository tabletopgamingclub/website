"use client";

import { useActionState, useEffect, useRef } from "react";

import { GlossaryCategorySelect } from "@/features/glossary/components/glossary-category-select";
import type { GlossaryCategoryRef } from "@/lib/types";

import { proposeGlossaryTermAction, type ProposalFormState } from "../proposal-actions";

const initialState: ProposalFormState = {};

const inputClassName =
  "rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary";

interface ProposalFormProps {
  categories: GlossaryCategoryRef[];
}

export function ProposalForm({ categories }: ProposalFormProps) {
  const [state, formAction, pending] = useActionState(proposeGlossaryTermAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="term" className="text-sm font-medium">
          Término
        </label>
        <input
          id="term"
          name="term"
          type="text"
          autoComplete="off"
          maxLength={100}
          required
          defaultValue={state.values?.term ?? ""}
          aria-invalid={state.errors?.term ? true : undefined}
          aria-describedby={state.errors?.term ? "term-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.term ? (
          <p id="term-error" className="text-sm text-danger">
            {state.errors.term}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="definition" className="text-sm font-medium">
          Definición
        </label>
        <textarea
          id="definition"
          name="definition"
          rows={4}
          maxLength={2000}
          required
          defaultValue={state.values?.definition ?? ""}
          aria-invalid={state.errors?.definition ? true : undefined}
          aria-describedby={state.errors?.definition ? "definition-error" : undefined}
          className={`${inputClassName} resize-y`}
        />
        {state.errors?.definition ? (
          <p id="definition-error" className="text-sm text-danger">
            {state.errors.definition}
          </p>
        ) : null}
      </div>

      <GlossaryCategorySelect
        id="categoryId"
        categories={categories}
        defaultValue={state.values?.categoryId ?? ""}
        error={state.errors?.categoryId}
        className={`${inputClassName} bg-background`}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="externalUrl" className="text-sm font-medium">
          Enlace externo <span className="font-normal opacity-70">(opcional)</span>
        </label>
        <input
          id="externalUrl"
          name="externalUrl"
          type="url"
          inputMode="url"
          autoComplete="off"
          maxLength={500}
          placeholder="https://"
          defaultValue={state.values?.externalUrl ?? ""}
          aria-invalid={state.errors?.externalUrl ? true : undefined}
          aria-describedby={state.errors?.externalUrl ? "externalUrl-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.externalUrl ? (
          <p id="externalUrl-error" className="text-sm text-danger">
            {state.errors.externalUrl}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      ) : null}

      {state.success ? (
        <p role="status" className="text-sm text-success">
          Propuesta enviada. Un administrador la va a revisar antes de publicarla.
        </p>
      ) : null}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Enviando..." : "Enviar propuesta"}
        </button>
      </div>
    </form>
  );
}
