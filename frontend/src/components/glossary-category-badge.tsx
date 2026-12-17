import Link from "next/link";

import type { GlossaryCategoryRef } from "@/lib/types";

interface GlossaryCategoryBadgeProps {
  category: GlossaryCategoryRef;
}

export function GlossaryCategoryBadge({ category }: GlossaryCategoryBadgeProps) {
  return (
    <Link
      href={`/glossary?category=${encodeURIComponent(category.slug)}`}
      aria-label={`Ver términos de la categoría ${category.name}`}
      className="inline-flex items-center rounded-full bg-brand px-2.5 py-0.5 text-xs font-medium text-brand-foreground transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {category.name}
    </Link>
  );
}
