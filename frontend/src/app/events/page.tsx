import type { Metadata } from "next";

import { BackLink } from "@/components/back-link";
import { getMonthOfDate, parseMonthParam, toMonthParam } from "@/lib/calendar";
import { getClubDate } from "@/lib/event-attendance";
import { getEventsByMonthRequest, type EventDetail } from "@/lib/events";

import { EventCalendar } from "./event-calendar";
import { EventsViewNav } from "./events-view-nav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Calendario de eventos | Club Lúdico",
  description: "Calendario mensual con las fechas y juntadas del Club Lúdico.",
};

interface EventsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function loadMonthEvents(month: string): Promise<EventDetail[] | null> {
  try {
    return await getEventsByMonthRequest(month);
  } catch {
    return null;
  }
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const { month: rawMonth } = await searchParams;
  const today = getClubDate();
  const currentMonth = getMonthOfDate(today);
  const month = parseMonthParam(rawMonth) ?? currentMonth;
  const events = await loadMonthEvents(toMonthParam(month));

  return (
    <main id="contenido" className="flex flex-1 justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-5xl">
        <BackLink href="/" label="Volver al inicio" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Agenda del club</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Eventos</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-70">
          Las juntadas del club mes a mes. Tocá un evento para ver sus actividades y anotarte.
        </p>
        <EventsViewNav current="calendar" />

        {events ? (
          <EventCalendar month={month} currentMonth={currentMonth} today={today} events={events} />
        ) : (
          <p role="alert" className="mt-10 text-sm text-danger">
            No se pudieron cargar los eventos. Intentá de nuevo en unos minutos.
          </p>
        )}
      </div>
    </main>
  );
}
