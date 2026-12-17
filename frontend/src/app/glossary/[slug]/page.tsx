import type { Metadata } from "next";

import GlossaryTermPage, { loadTerm } from "@/features/glossary/components/glossary-term-page";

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

export default GlossaryTermPage;
