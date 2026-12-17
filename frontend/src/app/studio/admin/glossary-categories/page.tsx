import type { Metadata } from "next";

import { BackLink } from "@/components/back-link";
import { getGlossaryCategoriesRequest } from "@/lib/glossary-categories";
import { requireAdmin } from "@/lib/guards";
import type { GlossaryCategory } from "@/lib/types";
import { CategoryCreateForm } from "./category-create-form";
import { CategoryList } from "./category-list";

export const metadata: Metadata = {
  title: "Categorías del glosario | Club Lúdico",
};

async function loadCategories(): Promise<GlossaryCategory[] | null> {
  try {
    return await getGlossaryCategoriesRequest();
  } catch {
    return null;
  }
}

export default async function GlossaryCategoriesPage() {
  await requireAdmin();
  const categories = await loadCategories();

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-xl">
        <BackLink href="/studio/admin" label="Volver al panel de administración" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <h1 className="mt-2 text-3xl font-semibold">Categorías del glosario</h1>
        <p className="mt-2 text-sm opacity-70">
          Agrupan los términos del glosario y permiten filtrarlos. Cada término puede tener una
          categoría.
        </p>

        <div className="mt-8">
          <CategoryCreateForm />
        </div>

        <section aria-labelledby="categorias" className="mt-10">
          <h2 id="categorias" className="text-lg font-semibold">
            Categorías
          </h2>
          {categories === null ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              No se pudieron cargar las categorías. Intentá de nuevo en unos minutos.
            </p>
          ) : categories.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">Todavía no hay categorías.</p>
          ) : (
            <CategoryList categories={categories} />
          )}
        </section>
      </section>
    </main>
  );
}
