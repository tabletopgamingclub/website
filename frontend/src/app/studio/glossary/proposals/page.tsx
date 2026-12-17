import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { Alert } from "@/components/ui/feedback";
import { getGlossaryProposalsRequest } from "@/features/glossary/api";
import { getGlossaryCategoriesOrEmpty } from "@/features/glossary/api";
import { requireSession } from "@/features/auth/guards";
import { isAdmin } from "@/lib/roles";
import type { GlossaryTerm } from "@/lib/types";
import { ProposalForm } from "@/features/glossary/components/proposal-form";

export const metadata: Metadata = {
  title: "Proponer un término | Club Lúdico",
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

async function loadOwnProposals(token: string): Promise<GlossaryTerm[] | null> {
  try {
    const result = await getGlossaryProposalsRequest(token, { limit: 100 });

    return result.items;
  } catch {
    return null;
  }
}

export default async function GlossaryProposalsPage() {
  const { token, user } = await requireSession();

  if (isAdmin(user)) {
    redirect("/studio/admin/glossary?crear=1");
  }

  const [proposals, categories] = await Promise.all([
    loadOwnProposals(token),
    getGlossaryCategoriesOrEmpty(),
  ]);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-xl">
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <BackLink href="/glossary" label="Volver al glosario" />
          <Link
            href="/studio"
            className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Volver a mi panel
          </Link>
        </div>
        <p className="text-sm uppercase tracking-wide opacity-70">Glosario</p>
        <h1 className="mt-2 text-3xl font-semibold">Proponer un término</h1>
        <p className="mt-2 text-sm opacity-70">
          ¿Falta alguna palabra que usamos en el club? Proponela con su definición y un
          administrador la va a revisar antes de sumarla al glosario.
        </p>

        <div className="mt-8">
          <ProposalForm categories={categories} />
        </div>

        <section aria-labelledby="mis-propuestas" className="mt-12">
          <h2 id="mis-propuestas" className="text-lg font-semibold">
            Tus propuestas pendientes
          </h2>
          {proposals === null ? (
            <Alert className="mt-3">
              No se pudieron cargar tus propuestas. Intentá de nuevo en unos minutos.
            </Alert>
          ) : proposals.length === 0 ? (
            <p className="mt-3 text-sm opacity-70">No tenés propuestas esperando revisión.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {proposals.map((proposal) => (
                <li key={proposal.id} className="rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold">{proposal.term}</p>
                    <span className="rounded-full bg-warning/25 px-2 py-0.5 text-xs font-medium">
                      En revisión
                    </span>
                  </div>
                  <p className="mt-1 text-sm whitespace-pre-line opacity-80">
                    {proposal.definition}
                  </p>
                  <p className="mt-2 text-xs opacity-60">
                    Enviada el {dateFormatter.format(new Date(proposal.createdAt))}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-sm opacity-70">
            Cuando se aprueba, el término aparece en el glosario. Si se rechaza, deja de figurar en
            esta lista.
          </p>
        </section>
      </section>
    </main>
  );
}
