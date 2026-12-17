import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { PaginationNav } from "@/components/pagination-nav";
import { getAllActivitiesRequest } from "@/features/activities/api";
import { isForbiddenError, isUnauthorizedError } from "@/lib/api/errors";
import { getGlossaryTermOptionsOrEmpty } from "@/features/glossary/api";
import { requireAdmin } from "@/features/auth/guards";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";
import type { ActivityWithOwner } from "@/lib/types";
import { AdminActivitiesList } from "@/features/admin/components/admin-activities-list";

export const metadata: Metadata = {
  title: "Actividades | Club Lúdico",
};

interface AdminActivitiesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function loadActivities(
  token: string,
  page: number,
): Promise<PaginatedResponse<ActivityWithOwner>> {
  try {
    const result = await getAllActivitiesRequest(token, {
      limit: PAGE_SIZE,
      offset: getOffset(page),
    });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadActivities(token, totalPages);
    }

    return result;
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect("/login");
    }

    if (isForbiddenError(error)) {
      redirect("/studio");
    }

    throw error;
  }
}

export default async function AdminActivitiesPage({ searchParams }: AdminActivitiesPageProps) {
  const { page: rawPage } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const { token } = await requireAdmin();
  const [result, glossaryTerms] = await Promise.all([
    loadActivities(token, requestedPage),
    getGlossaryTermOptionsOrEmpty(),
  ]);
  const totalPages = getTotalPages(result.pagination);
  const page = Math.min(requestedPage, totalPages);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-4xl">
        <BackLink href="/studio/admin" label="Volver al panel de administración" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <h1 className="mt-2 text-3xl font-semibold">Actividades</h1>
        <p className="mt-2 text-sm opacity-70">
          Todas las actividades propuestas por los miembros. Podés editarlas o eliminarlas.
        </p>

        {result.items.length === 0 ? (
          <p className="mt-8 text-sm opacity-70">Todavía no hay actividades.</p>
        ) : (
          <>
            <AdminActivitiesList activities={result.items} glossaryTerms={glossaryTerms} />
            <PaginationNav
              pathname="/studio/admin/activities"
              page={page}
              totalPages={totalPages}
            />
          </>
        )}
      </section>
    </main>
  );
}
