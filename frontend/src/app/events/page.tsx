import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { getMonthOfDate, parseMonthParam, toMonthParam } from "@/features/events/calendar";
import { getClubDate } from "@/features/events/event-attendance";
import { getEventsByMonthRequest } from "@/features/events/api";

import { EventCalendar } from "@/features/events/components/event-calendar";
import { EventsViewNav } from "@/features/events/components/events-view-nav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Calendario de eventos | Club Lúdico",
  description: "Calendario mensual con las fechas y juntadas del Club Lúdico.",
};

interface EventsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const { month: rawMonth } = await searchParams;
  const today = getClubDate();
  const currentMonth = getMonthOfDate(today);
  const month = parseMonthParam(rawMonth) ?? currentMonth;
  const events = await getEventsByMonthRequest(toMonthParam(month));

  return (
    <PageShell width="xl" back={{ href: "/", label: "Volver al inicio" }}>
      <PageHeader
        eyebrow="Agenda del club"
        title="Eventos"
        description="Las juntadas del club mes a mes. Tocá un evento para ver sus actividades y anotarte."
      />
      <EventsViewNav current="calendar" />
      <EventCalendar month={month} currentMonth={currentMonth} today={today} events={events} />
    </PageShell>
  );
}
