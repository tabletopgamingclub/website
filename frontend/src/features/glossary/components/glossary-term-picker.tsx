"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

import type { GlossaryTermLink } from "@/lib/types";

const MAX_SELECTED_TERMS = 10;

interface GlossaryTermPickerProps {
  idPrefix: string;
  terms: GlossaryTermLink[];
  selectedIds: string[];
  error?: string;
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function readCheckedIds(fieldset: HTMLFieldSetElement | null): string[] {
  const inputs = fieldset?.querySelectorAll<HTMLInputElement>(
    'input[name="glossaryTermIds"]:checked',
  );

  return inputs ? Array.from(inputs, (input) => input.value) : [];
}

export function GlossaryTermPicker({
  idPrefix,
  terms,
  selectedIds,
  error,
}: GlossaryTermPickerProps) {
  const initialIds = new Set(selectedIds);
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  const [selected, setSelected] = useState<string[]>(() =>
    selectedIds.filter((id) => terms.some((term) => term.id === id)),
  );
  const [query, setQuery] = useState("");
  const statusId = useId();
  const normalizedQuery = normalize(query);
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const selectedTerms = terms.filter((term) => selectedSet.has(term.id));
  const visibleIds = useMemo(
    () =>
      new Set(
        terms
          .filter((term) => !normalizedQuery || normalize(term.term).includes(normalizedQuery))
          .map((term) => term.id),
      ),
    [terms, normalizedQuery],
  );
  const isFull = selected.length >= MAX_SELECTED_TERMS;
  const errorId = `${idPrefix}-glossary-error`;

  useEffect(() => {
    const form = fieldsetRef.current?.form;

    if (!form) {
      return;
    }

    function handleReset(): void {
      setQuery("");
      requestAnimationFrame(() => setSelected(readCheckedIds(fieldsetRef.current)));
    }

    form.addEventListener("reset", handleReset);

    return () => form.removeEventListener("reset", handleReset);
  }, []);

  if (terms.length === 0) {
    return null;
  }

  function syncSelected(): void {
    setSelected(readCheckedIds(fieldsetRef.current));
  }

  function removeTerm(termId: string): void {
    const input = document.getElementById(`${idPrefix}-glossary-${termId}`);

    if (input instanceof HTMLInputElement) {
      input.checked = false;
    }

    syncSelected();
  }

  return (
    <fieldset
      ref={fieldsetRef}
      aria-describedby={error ? errorId : undefined}
      className="flex flex-col gap-2"
    >
      <input type="hidden" name="glossaryTermsIncluded" value="1" />
      <legend className="text-sm font-medium">
        Términos del glosario <span className="font-normal opacity-70">(opcional)</span>
      </legend>
      <p className="text-xs opacity-70">
        Marcá los términos que aparecen en la actividad para que quien la lea pueda consultarlos.
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <span id={statusId} aria-live="polite" className="text-xs opacity-70">
          {selected.length} de {MAX_SELECTED_TERMS} elegidos
        </span>
        {selectedTerms.map((term) => (
          <button
            key={term.id}
            type="button"
            onClick={() => removeTerm(term.id)}
            aria-label={`Quitar ${term.term}`}
            className="inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-0.5 text-xs font-medium text-brand-foreground transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {term.term}
            <span aria-hidden="true">✕</span>
          </button>
        ))}
      </div>

      <label htmlFor={`${idPrefix}-glossary-search`} className="sr-only">
        Buscar término del glosario
      </label>
      <input
        id={`${idPrefix}-glossary-search`}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
          }
        }}
        placeholder="Buscar término…"
        autoComplete="off"
        className="rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
      />

      <div className="max-h-48 overflow-y-auto rounded-md border border-border-strong p-2">
        {visibleIds.size === 0 ? (
          <p className="px-1.5 py-1 text-sm opacity-70">Ningún término coincide con «{query}».</p>
        ) : null}
        <ul className="grid gap-1 sm:grid-cols-2">
          {terms.map((term) => {
            const inputId = `${idPrefix}-glossary-${term.id}`;
            const isChecked = selectedSet.has(term.id);
            const isDisabled = isFull && !isChecked;

            return (
              <li key={term.id} hidden={!visibleIds.has(term.id)}>
                <label
                  htmlFor={inputId}
                  className={`flex items-center gap-2 rounded px-1.5 py-1 text-sm ${
                    isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-muted"
                  }`}
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    name="glossaryTermIds"
                    value={term.id}
                    defaultChecked={initialIds.has(term.id)}
                    disabled={isDisabled}
                    onChange={syncSelected}
                    aria-describedby={statusId}
                    className="size-4 accent-primary"
                  />
                  {term.term}
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      {isFull ? (
        <p className="text-xs opacity-70">
          Llegaste al máximo de {MAX_SELECTED_TERMS} términos. Quitá alguno para elegir otro.
        </p>
      ) : null}

      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
