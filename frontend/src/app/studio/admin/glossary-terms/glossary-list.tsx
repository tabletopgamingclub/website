"use client";

import { useActionState, useEffect, useState } from "react";

import type { GlossaryCategoryRef, GlossaryTerm } from "@/lib/types";
import { deleteGlossaryTermAction, type GlossaryDeleteState } from "./actions";
import { GlossaryEditForm } from "./glossary-edit-form";

interface GlossaryListProps {
  terms: GlossaryTerm[];
  categories: GlossaryCategoryRef[];
}

const controlClassName =
  "rounded-md px-1 text-sm opacity-70 underline-offset-4 transition-opacity hover:underline hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function GlossaryList({ terms, categories }: GlossaryListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <ol className="mt-4 space-y-4">
      {terms.map((term) => {
        const isEditing = editingId === term.id;
        const isDeleting = deletingId === term.id;
        const showControls = !isEditing && !isDeleting;

        return (
          <li key={term.id}>
            <article
              id={term.slug}
              className="scroll-mt-24 rounded-xl border border-border p-4 transition-colors sm:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold">
                  <a
                    href={`/glossary#${term.slug}`}
                    className="rounded-md underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {term.term}
                  </a>
                </h3>
                <div className="flex items-center gap-1">
                  {showControls ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditingId(term.id)}
                        className={controlClassName}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(term.id)}
                        className={controlClassName}
                      >
                        Eliminar
                      </button>
                    </>
                  ) : null}
                  <a
                    href={`/glossary#${term.slug}`}
                    aria-label={`Enlace directo a ${term.term}`}
                    className="rounded-md px-1 text-sm opacity-50 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    #
                  </a>
                </div>
              </div>

              {isEditing ? (
                <GlossaryEditForm
                  key={term.id}
                  term={term}
                  categories={categories}
                  onCancel={() => setEditingId(null)}
                  onSaved={() => setEditingId(null)}
                />
              ) : (
                <p className="mt-2 text-sm leading-relaxed whitespace-pre-line opacity-80">
                  {term.definition}
                </p>
              )}

              {isDeleting ? (
                <GlossaryDeleteConfirm
                  key={term.id}
                  term={term}
                  onCancel={() => setDeletingId(null)}
                />
              ) : null}
            </article>
          </li>
        );
      })}
    </ol>
  );
}

const initialDeleteState: GlossaryDeleteState = {};

function GlossaryDeleteConfirm({
  term,
  onCancel,
}: Readonly<{ term: GlossaryTerm; onCancel: () => void }>) {
  const [state, formAction, pending] = useActionState(deleteGlossaryTermAction, initialDeleteState);

  useEffect(() => {
    if (state.success) {
      onCancel();
    }
  }, [state.success, onCancel]);

  return (
    <div
      role="alert"
      aria-labelledby={`delete-${term.id}-title`}
      className="mt-3 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm"
    >
      <p id={`delete-${term.id}-title`} className="font-medium">
        ¿Eliminar «{term.term}» del glosario?
      </p>
      <p className="mt-1 opacity-70">
        Esta acción no se puede deshacer y el enlace directo dejará de funcionar.
      </p>

      {state.error ? (
        <p role="alert" className="mt-2 text-danger">
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="mt-3 flex items-center gap-3">
        <input type="hidden" name="id" defaultValue={term.id} />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-danger px-3 py-1.5 text-sm font-medium text-danger-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Eliminando..." : "Sí, eliminar"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          autoFocus
          className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
        >
          Cancelar
        </button>
      </form>
    </div>
  );
}
