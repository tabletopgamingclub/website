"use client";

import { useActionState, useEffect, useRef } from "react";

import { createGlossaryCategoryAction, type CategoryFormState } from "./actions";

const initialState: CategoryFormState = {};

export function CategoryCreateForm() {
  const [state, formAction, pending] = useActionState(createGlossaryCategoryAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-1.5" noValidate>
      <label htmlFor="category-name" className="text-sm font-medium">
        Nueva categoría
      </label>
      <div className="flex flex-wrap gap-3">
        <input
          id="category-name"
          name="name"
          type="text"
          autoComplete="off"
          maxLength={50}
          required
          defaultValue={state.name ?? ""}
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "category-name-error" : undefined}
          className="min-w-0 flex-1 rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Creando..." : "Crear categoría"}
        </button>
      </div>
      {state.error ? (
        <p id="category-name-error" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="text-sm text-success">
          Categoría creada.
        </p>
      ) : null}
    </form>
  );
}
