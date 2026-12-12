import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getGlossaryTermsRequest, type GlossaryTerm } from "@/lib/glossary";
import { isAdmin } from "@/lib/roles";
import { getCurrentUser } from "@/lib/session";
import { GlossaryForm } from "./glossary-form";
import { GlossaryList } from "./glossary-list";

export const metadata: Metadata = {
  title: "Glosario | Club Lúdico",
  description: "Términos y definiciones que se usan en el Club Lúdico.",
};

interface GlossaryData {
  terms: GlossaryTerm[];
  failed: boolean;
}

async function loadGlossary(): Promise<GlossaryData> {
  try {
    return { terms: await getGlossaryTermsRequest(), failed: false };
  } catch {
    return { terms: [], failed: true };
  }
}

export default async function GlossaryPage() {
  const [user, glossary] = await Promise.all([getCurrentUser(), loadGlossary()]);
  const canCreate = user !== null && isAdmin(user);

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="flex flex-1 justify-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="w-full max-w-3xl">
          <p className="text-sm uppercase tracking-wide opacity-60">Comunidad</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Glosario</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-70">
            Términos que usamos en el club, con su definición y un enlace directo a cada uno.
          </p>

          {canCreate ? (
            <section
              aria-labelledby="agregar-termino"
              className="mt-8 rounded-xl border border-black/10 p-4 shadow-sm dark:border-white/15 sm:p-6"
            >
              <h2 id="agregar-termino" className="text-lg font-semibold">
                Agregar un término
              </h2>
              <p className="mt-1 text-sm opacity-70">
                El enlace del término se genera automáticamente a partir del nombre.
              </p>
              <GlossaryForm />
            </section>
          ) : null}

          <section aria-labelledby="terminos" className="mt-10">
            <h2 id="terminos" className="text-lg font-semibold">
              Términos
            </h2>

            {glossary.failed ? (
              <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
                No se pudieron cargar los términos. Intentá de nuevo en unos minutos.
              </p>
            ) : glossary.terms.length === 0 ? (
              <p className="mt-4 text-sm opacity-70">Todavía no hay términos en el glosario.</p>
            ) : (
              <GlossaryList terms={glossary.terms} />
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
