"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ExternalLink } from "@/components/external-link";
import { GlossaryCategoryBadge } from "@/features/glossary/components/glossary-category-badge";
import { getGlossaryTermPath, isLongDefinition } from "@/features/glossary/display";
import type { GlossaryTerm } from "@/lib/types";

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
        const isLong = isLongDefinition(term.definition);

        return (
          <li key={term.id} className="reveal">
            <article
              id={term.slug}
              className={`scroll-mt-24 rounded-xl border p-4 transition-colors sm:p-5 ${
                isHighlighted ? "border-warning bg-warning/25" : "border-border"
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="text-lg font-semibold">
                    <Link
                      href={getGlossaryTermPath(term.slug)}
                      className="rounded-md underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {term.term}
                    </Link>
                  </h3>
                  {term.category ? <GlossaryCategoryBadge category={term.category} /> : null}
                </div>
                <a
                  href={`/glossary#${term.slug}`}
                  aria-label={`Enlace directo a ${term.term}`}
                  className="rounded-md px-1 text-sm opacity-50 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  #
                </a>
              </div>

              <p
                className={`mt-2 text-sm leading-relaxed whitespace-pre-line opacity-80 ${
                  isLong ? "line-clamp-4" : ""
                }`}
              >
                {term.definition}
              </p>

              {isLong || term.externalUrl ? (
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {isLong ? (
                    <Link
                      href={getGlossaryTermPath(term.slug)}
                      aria-label={`Leer la definición completa de ${term.term}`}
                      className="rounded-md text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      Leer completo <span aria-hidden="true">→</span>
                    </Link>
                  ) : null}
                  {term.externalUrl ? <ExternalLink href={term.externalUrl} /> : null}
                </div>
              ) : null}
            </article>
          </li>
        );
      })}
    </ol>
  );
}
