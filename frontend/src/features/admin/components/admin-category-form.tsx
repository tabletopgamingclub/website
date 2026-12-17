"use client";

import { Button } from "@/components/ui/button";
import { inputClassName } from "@/components/ui/input";
import { useActionState, useEffect } from "react";

import type { GlossaryCategory } from "@/lib/types";
import {
  createGlossaryCategoryAction,
  renameGlossaryCategoryAction,
  type CategoryFormState,
} from "../category-actions";

interface AdminCategoryFormProps {
  category?: GlossaryCategory;
  onCancel: () => void;
  onSuccess: () => void;
}

export function AdminCategoryForm({ category, onCancel, onSuccess }: AdminCategoryFormProps) {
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
          className={inputClassName}
          data-modal-autofocus
        />
        {state.error ? (
          <p id={`${inputId}-error`} className="text-sm text-danger">
            {state.error}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear categoría"}
        </Button>
      </div>
    </form>
  );
}
