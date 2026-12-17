import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { BackLink } from "@/components/back-link";
import { ExternalLink } from "@/components/external-link";
import { GlossaryCategoryBadge } from "@/features/glossary/components/glossary-category-badge";
import { getGlossaryTermRequest } from "@/features/glossary/api";
import { getApiError } from "@/lib/api/errors";
import type { GlossaryTerm } from "@/lib/types";

const loadTerm = cache(async (slug: string): Promise<GlossaryTerm> => {
  try {
    return await getGlossaryTermRequest(slug);
  } catch (error) {
    if (getApiError(error)?.status === 404) {
      notFound();
    }

    throw error;
  }
});

export async function generateMetadata({
  params,
}: PageProps<"/glossary/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const term = await loadTerm(slug);

  return {
    title: `${term.term} | Glosario | Club Lúdico`,
    description: term.definition.slice(0, 160),
  };
}

export default async function GlossaryTermPage({ params }: PageProps<"/glossary/[slug]">) {
  const { slug } = await params;
  const term = await loadTerm(slug);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-4 py-12 sm:px-6 sm:py-16">
      <article className="w-full max-w-2xl">
        <BackLink href={`/glossary#${term.slug}`} label="Volver al glosario" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Glosario</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{term.term}</h1>
        {term.category ? (
          <div className="mt-3">
            <GlossaryCategoryBadge category={term.category} />
          </div>
        ) : null}
        <p className="mt-6 text-base leading-relaxed whitespace-pre-line opacity-90">
          {term.definition}
        </p>
        {term.externalUrl ? <ExternalLink href={term.externalUrl} className="mt-6" /> : null}
      </article>
    </main>
  );
}
