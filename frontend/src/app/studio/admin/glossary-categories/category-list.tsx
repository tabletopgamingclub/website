"use client";

import { useActionState, useEffect, useState } from "react";

import type { GlossaryCategory } from "@/lib/types";
import {
  deleteGlossaryCategoryAction,
  renameGlossaryCategoryAction,
  type CategoryFormState,
} from "./actions";

const initialState: CategoryFormState = {};

const controlClassName =
  "rounded-md px-1 text-sm opacity-70 underline-offset-4 transition-opacity hover:underline hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function formatTermsCount(count: number): string {
  return count === 1 ? "1 término" : `${count} términos`;
}

interface CategoryListProps {
  categories: GlossaryCategory[];
}

export function CategoryList({ categories }: CategoryListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
      {categories.map((category) => (
        <li key={category.id} className="p-4">
          {editingId === category.id ? (
            <CategoryRenameForm category={category} onDone={() => setEditingId(null)} />
          ) : (
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p>
                <span className="font-medium">{category.name}</span>
                <span className="text-sm opacity-60">
                  {" "}
                  · {formatTermsCount(category.termsCount)}
                </span>
              </p>
              {deletingId === category.id ? null : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditingId(category.id)}
                    className={controlClassName}
                  >
                    Renombrar
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingId(category.id)}
                    className={controlClassName}
                  >
                    Eliminar
                  </button>
                </div>
              )}
            </div>
          )}
          {deletingId === category.id ? (
            <CategoryDeleteConfirm category={category} onDone={() => setDeletingId(null)} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function CategoryRenameForm({
  category,
  onDone,
}: Readonly<{ category: GlossaryCategory; onDone: () => void }>) {
  const [state, formAction, pending] = useActionState(renameGlossaryCategoryAction, initialState);
  const inputId = `category-${category.id}`;

  useEffect(() => {
    if (state.success) {
      onDone();
    }
  }, [state.success, onDone]);

  return (
    <form action={formAction} className="flex flex-col gap-1.5" noValidate>
      <input type="hidden" name="id" value={category.id} />
      <label htmlFor={inputId} className="sr-only">
        Nuevo nombre para {category.name}
      </label>
      <div className="flex flex-wrap gap-3">
        <input
          id={inputId}
          name="name"
          type="text"
          autoComplete="off"
          maxLength={50}
          required
          autoFocus
          defaultValue={state.name ?? category.name}
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? `${inputId}-error` : undefined}
          className="min-w-0 flex-1 rounded-md border border-border-strong bg-transparent px-3 py-1.5 text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Guardando..." : "Guardar"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
        >
          Cancelar
        </button>
      </div>
      {state.error ? (
        <p id={`${inputId}-error`} className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

function CategoryDeleteConfirm({
  category,
  onDone,
}: Readonly<{ category: GlossaryCategory; onDone: () => void }>) {
  const [state, formAction, pending] = useActionState(deleteGlossaryCategoryAction, initialState);

  useEffect(() => {
    if (state.success) {
      onDone();
    }
  }, [state.success, onDone]);

  return (
    <div role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm">
      <p className="font-medium">¿Eliminar la categoría «{category.name}»?</p>
      <p className="mt-1 opacity-70">
        Sus {formatTermsCount(category.termsCount)} se mantienen en el glosario, sin categoría.
      </p>
      {state.error ? <p className="mt-2 text-danger">{state.error}</p> : null}
      <form action={formAction} className="mt-3 flex items-center gap-3">
        <input type="hidden" name="id" value={category.id} />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-danger px-3 py-1.5 text-sm font-medium text-danger-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Eliminando..." : "Sí, eliminar"}
        </button>
        <button
          type="button"
          onClick={onDone}
          autoFocus
          className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
        >
          Cancelar
        </button>
      </form>
    </div>
  );
}
