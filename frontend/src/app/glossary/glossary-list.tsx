"use client";

import { useEffect, useState } from "react";

import type { GlossaryTerm } from "@/lib/glossary";

interface GlossaryListProps {
  terms: GlossaryTerm[];
}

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

export function GlossaryList({ terms }: GlossaryListProps) {
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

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
                <a
                  href={`/glossary#${term.slug}`}
                  aria-label={`Enlace directo a ${term.term}`}
                  className="rounded-md px-1 text-sm opacity-50 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  #
                </a>
              </div>

              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line opacity-80">
                {term.definition}
              </p>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
