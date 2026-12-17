import type { Metadata } from "next";

import { BackLink } from "@/components/back-link";
import { getGlossaryCategoriesRequest } from "@/features/glossary/categories-api";
import { requireAdmin } from "@/lib/guards";
import type { GlossaryCategory } from "@/lib/types";
import { CategoriesAdminList } from "@/features/admin/components/categories-admin-list";

export const metadata: Metadata = {
  title: "Categorías del glosario | Club Lúdico",
};

interface GlossaryCategoriesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function loadCategories(): Promise<GlossaryCategory[] | null> {
  try {
    return await getGlossaryCategoriesRequest();
  } catch {
    return null;
  }
}

export default async function GlossaryCategoriesPage({
  searchParams,
}: GlossaryCategoriesPageProps) {
  const { crear } = await searchParams;
  await requireAdmin();
  const categories = await loadCategories();

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-2xl">
        <BackLink href="/studio/admin" label="Volver al panel de administración" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <h1 className="mt-2 text-3xl font-semibold">Categorías del glosario</h1>
        <p className="mt-2 text-sm opacity-70">
          Agrupan los términos del glosario y permiten filtrarlos. Cada término puede tener una
          categoría.
        </p>

        <section aria-labelledby="categorias" className="mt-8">
          {categories === null ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              No se pudieron cargar las categorías. Intentá de nuevo en unos minutos.
            </p>
          ) : (
            <CategoriesAdminList categories={categories} initialCreateOpen={crear === "1"} />
          )}
        </section>
      </section>
    </main>
  );
}
