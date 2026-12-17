import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { PaginationNav } from "@/components/pagination-nav";
import { isForbiddenError, isUnauthorizedError } from "@/lib/api/errors";
import { getEventsRequest, type EventDetail } from "@/features/events/api";
import { requireAdmin } from "@/features/auth/guards";
import {
  getOffset,
  getTotalPages,
  PAGE_SIZE,
  parsePageNumber,
  type PaginatedResponse,
} from "@/lib/pagination";
import { AdminEventsTable } from "@/features/admin/components/admin-events-table";

export const metadata: Metadata = {
  title: "Eventos | Club Lúdico",
};

interface AdminEventsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function loadEvents(token: string, page: number): Promise<PaginatedResponse<EventDetail>> {
  try {
    const result = await getEventsRequest(token, {
      limit: PAGE_SIZE,
      offset: getOffset(page),
    });
    const totalPages = getTotalPages(result.pagination);

    if (page > totalPages) {
      return loadEvents(token, totalPages);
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

export default async function AdminEventsPage({ searchParams }: AdminEventsPageProps) {
  const { page: rawPage, crear } = await searchParams;
  const requestedPage = parsePageNumber(rawPage);
  const { token } = await requireAdmin();
  const result = await loadEvents(token, requestedPage);
  const totalPages = getTotalPages(result.pagination);
  const page = Math.min(requestedPage, totalPages);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <section className="w-full max-w-5xl">
        <BackLink href="/studio/admin" label="Volver al panel de administración" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Panel de administración</p>
        <AdminEventsTable events={result.items} initialCreateOpen={crear === "1"} />
        <PaginationNav pathname="/studio/admin/events" page={page} totalPages={totalPages} />
      </section>
    </main>
  );
}
