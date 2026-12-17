"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { inputClassName } from "@/components/ui/input";
import { useActionState, useEffect } from "react";

import { GlossaryCategorySelect } from "@/features/glossary/components/glossary-category-select";
import type { GlossaryCategoryRef, GlossaryTerm } from "@/lib/types";
import {
  createGlossaryTermAction,
  updateGlossaryTermAction,
  type GlossaryTermFormState,
} from "../glossary-actions";

interface AdminGlossaryTermFormProps {
  term?: GlossaryTerm;
  categories: GlossaryCategoryRef[];
  onCancel: () => void;
  onSuccess: () => void;
}

export function AdminGlossaryTermForm({
  term,
  categories,
  onCancel,
  onSuccess,
}: AdminGlossaryTermFormProps) {
  const isEditing = Boolean(term);
  const idPrefix = term ? `term-${term.id}` : "term-new";
  const initialValues = {
    term: term?.term ?? "",
    definition: term?.definition ?? "",
    externalUrl: term?.externalUrl ?? "",
    categoryId: term?.category?.id ?? "",
  };
  const [state, formAction, pending] = useActionState<GlossaryTermFormState, FormData>(
    isEditing ? updateGlossaryTermAction : createGlossaryTermAction,
    { values: initialValues },
  );

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {term ? <input type="hidden" name="id" value={term.id} /> : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-term`} className="text-sm font-medium">
          Término
        </label>
        <input
          id={`${idPrefix}-term`}
          name="term"
          type="text"
          autoComplete="off"
          maxLength={100}
          required
          defaultValue={state.values?.term ?? initialValues.term}
          aria-invalid={state.errors?.term ? true : undefined}
          aria-describedby={state.errors?.term ? `${idPrefix}-term-error` : undefined}
          className={inputClassName}
          data-modal-autofocus
        />
        {state.errors?.term ? (
          <p id={`${idPrefix}-term-error`} className="text-sm text-danger">
            {state.errors.term}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-definition`} className="text-sm font-medium">
          Definición
        </label>
        <textarea
          id={`${idPrefix}-definition`}
          name="definition"
          rows={4}
          maxLength={2000}
          required
          defaultValue={state.values?.definition ?? initialValues.definition}
          aria-invalid={state.errors?.definition ? true : undefined}
          aria-describedby={state.errors?.definition ? `${idPrefix}-definition-error` : undefined}
          className={`${inputClassName} resize-y`}
        />
        {state.errors?.definition ? (
          <p id={`${idPrefix}-definition-error`} className="text-sm text-danger">
            {state.errors.definition}
          </p>
        ) : null}
      </div>

      <GlossaryCategorySelect
        id={`${idPrefix}-categoryId`}
        categories={categories}
        defaultValue={state.values?.categoryId ?? initialValues.categoryId}
        error={state.errors?.categoryId}
        className={`${inputClassName} bg-background`}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-externalUrl`} className="text-sm font-medium">
          Enlace externo <span className="font-normal opacity-70">(opcional)</span>
        </label>
        <input
          id={`${idPrefix}-externalUrl`}
          name="externalUrl"
          type="url"
          inputMode="url"
          autoComplete="off"
          maxLength={500}
          placeholder="https://"
          defaultValue={state.values?.externalUrl ?? initialValues.externalUrl}
          aria-invalid={state.errors?.externalUrl ? true : undefined}
          aria-describedby={state.errors?.externalUrl ? `${idPrefix}-externalUrl-error` : undefined}
          className={inputClassName}
        />
        {state.errors?.externalUrl ? (
          <p id={`${idPrefix}-externalUrl-error`} className="text-sm text-danger">
            {state.errors.externalUrl}
          </p>
        ) : null}
      </div>

      {state.message ? <Alert>{state.message}</Alert> : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : isEditing ? "Guardar cambios" : "Agregar término"}
        </Button>
      </div>
    </form>
  );
}
