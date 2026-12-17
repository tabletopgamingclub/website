"use client";

import { useActionState, useEffect } from "react";

import type { GlossaryCategory } from "@/lib/types";
import {
  createGlossaryCategoryAction,
  renameGlossaryCategoryAction,
  type CategoryFormState,
} from "../category-actions";

interface CategoryFormProps {
  category?: GlossaryCategory;
  onCancel: () => void;
  onSuccess: () => void;
}

export function CategoryForm({ category, onCancel, onSuccess }: CategoryFormProps) {
  const isEditing = Boolean(category);
  const initialName = category?.name ?? "";
  const inputId = category ? `category-edit-${category.id}` : "category-new";
  const [state, formAction, pending] = useActionState<CategoryFormState, FormData>(
    isEditing ? renameGlossaryCategoryAction : createGlossaryCategoryAction,
    { name: initialName },
  );

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {category ? <input type="hidden" name="id" value={category.id} /> : null}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-sm font-medium">
          Nombre de la categoría
        </label>
        <input
          id={inputId}
          name="name"
          type="text"
          autoComplete="off"
          maxLength={50}
          required
          defaultValue={state.name ?? initialName}
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? `${inputId}-error` : undefined}
          className="rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          data-modal-autofocus
        />
        {state.error ? (
          <p id={`${inputId}-error`} className="text-sm text-danger">
            {state.error}
          </p>
        ) : null}
      </div>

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
          {pending ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear categoría"}
        </button>
      </div>
    </form>
  );
}
