"use client";

import { useActionState, useEffect, useState } from "react";

import type { GlossaryTerm } from "@/lib/glossary";
import { deleteGlossaryTermAction, type GlossaryDeleteState } from "./actions";
import { GlossaryEditForm } from "./glossary-edit-form";

interface GlossaryListProps {
  terms: GlossaryTerm[];
  canManage: boolean;
}

const controlClassName =
  "rounded-md px-1 text-sm opacity-60 underline-offset-4 transition-opacity hover:underline hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

function getHashId(): string | null {
  const hash = window.location.hash.slice(1);

  if (!hash) {
    return null;
  }

  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
}

export function GlossaryList({ terms, canManage }: GlossaryListProps) {
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    function applyHash(): void {
      const id = getHashId();

      if (!id) {
        setHighlightedId(null);
        return;
      }

      const element = document.getElementById(id);

      if (!element) {
        setHighlightedId(null);
        return;
      }

      setHighlightedId(id);
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    applyHash();
    window.addEventListener("hashchange", applyHash);

    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  return (
    <ol className="mt-4 space-y-4">
      {terms.map((term) => {
        const isHighlighted = highlightedId === term.slug;
        const isEditing = editingId === term.id;
        const isDeleting = deletingId === term.id;
        const showControls = canManage && !isEditing && !isDeleting;

        return (
          <li key={term.id}>
            <article
              id={term.slug}
              className={`scroll-mt-24 rounded-xl border p-4 transition-colors sm:p-5 ${
                isHighlighted
                  ? "border-amber-400 bg-amber-50 dark:border-amber-400/70 dark:bg-amber-400/10"
                  : "border-black/10 dark:border-white/15"
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold">
                  <a
                    href={`/glossary#${term.slug}`}
                    className="rounded-md underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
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
                    className="rounded-md px-1 text-sm opacity-50 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    #
                  </a>
                </div>
              </div>

              {isEditing ? (
                <GlossaryEditForm
                  key={term.id}
                  term={term}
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
      className="mt-3 rounded-lg border border-red-300 bg-red-50 p-3 text-sm dark:border-red-400/40 dark:bg-red-400/10"
    >
      <p id={`delete-${term.id}-title`} className="font-medium">
        ¿Eliminar «{term.term}» del glosario?
      </p>
      <p className="mt-1 opacity-70">
        Esta acción no se puede deshacer y el enlace directo dejará de funcionar.
      </p>

      {state.error ? (
        <p role="alert" className="mt-2 text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="mt-3 flex items-center gap-3">
        <input type="hidden" name="id" defaultValue={term.id} />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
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
