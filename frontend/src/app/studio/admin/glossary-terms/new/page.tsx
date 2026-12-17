import type { Metadata } from "next";

import { BackLink } from "@/components/back-link";
import { getGlossaryCategoriesOrEmpty } from "@/lib/glossary-categories";
import { requireAdmin } from "@/lib/guards";
import { GlossaryForm } from "./glossary-form";

export const metadata: Metadata = {
  title: "Nuevo término del glosario | Club Lúdico",
};

export default async function NewGlossaryTermPage() {
  await requireAdmin();
  const categories = await getGlossaryCategoriesOrEmpty();

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-xl">
        <BackLink href="/studio/admin" label="Volver al panel de administración" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <h1 className="mt-2 text-3xl font-semibold">Crear término del glosario</h1>
        <p className="mt-2 text-sm opacity-70">
          Completá los datos para agregar un término nuevo al glosario del club.
        </p>

        <div className="mt-8">
          <GlossaryForm categories={categories} />
        </div>
      </section>
    </main>
  );
}
