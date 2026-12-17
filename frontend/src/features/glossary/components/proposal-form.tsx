"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { inputClassName } from "@/components/ui/input";
import { useActionState, useEffect, useRef } from "react";

import { GlossaryCategorySelect } from "@/features/glossary/components/glossary-category-select";
import type { GlossaryCategoryRef } from "@/lib/types";

import { proposeGlossaryTermAction, type ProposalFormState } from "../proposal-actions";

const initialState: ProposalFormState = {};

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

      {state.message ? <Alert>{state.message}</Alert> : null}

      {state.success ? (
        <Alert tone="success">
          Propuesta enviada. Un administrador la va a revisar antes de publicarla.
        </Alert>
      ) : null}

      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Enviando..." : "Enviar propuesta"}
        </Button>
      </div>
    </form>
  );
}
