import Link from "next/link";

import { getGlossaryTermPath } from "@/features/glossary/display";
import type { GlossaryTermLink } from "@/lib/types";

interface GlossaryTermChipsProps {
  terms: GlossaryTermLink[];
  className?: string;
}

export function GlossaryTermChips({ terms, className = "" }: GlossaryTermChipsProps) {
  if (terms.length === 0) {
    return null;
  }

  return (
    <div className={`flex flex-wrap items-center gap-1.5 text-xs ${className}`}>
      <span className="opacity-70">Glosario:</span>
      <ul className="contents">
        {terms.map((term) => (
          <li key={term.id}>
            <Link
              href={getGlossaryTermPath(term.slug)}
              className="inline-flex items-center rounded-full border border-border-strong px-2 py-0.5 font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {term.term}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
