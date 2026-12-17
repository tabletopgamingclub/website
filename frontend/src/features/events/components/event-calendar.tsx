import Link from "next/link";

import {
  buildMonthWeeks,
  formatMonthLabel,
  isSameMonth,
  shiftMonth,
  toMonthParam,
  WEEKDAYS,
  type CalendarMonth,
} from "@/features/events/calendar";
import { LiveAttendeesCount } from "@/features/realtime/components/live-attendees-count";
import type { EventDetail } from "@/features/events/api";

interface EventCalendarProps {
  month: CalendarMonth;
  currentMonth: CalendarMonth;
  today: string;
  events: EventDetail[];
}

const navLinkClassName =
  "inline-flex items-center gap-1 rounded-md border border-border-strong px-3 py-1.5 text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const agendaDateFormatter = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  timeZone: "UTC",
});

function getMonthHref(month: CalendarMonth): string {
  return `/events?month=${toMonthParam(month)}`;
}

function groupEventsByDate(events: EventDetail[]): Map<string, EventDetail[]> {
  const groups = new Map<string, EventDetail[]>();

  for (const event of events) {
    const date = event.date.slice(0, 10);
    groups.set(date, [...(groups.get(date) ?? []), event]);
  }

  return groups;
}

export function EventCalendar({ month, currentMonth, today, events }: EventCalendarProps) {
  const weeks = buildMonthWeeks(month);
  const eventsByDate = groupEventsByDate(events);
  const previousMonth = shiftMonth(month, -1);
  const nextMonth = shiftMonth(month, 1);
  const monthLabel = formatMonthLabel(month);

  return (
    <section aria-labelledby="calendario-mes" className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={getMonthHref(previousMonth)}
          aria-label={`Mes anterior: ${formatMonthLabel(previousMonth)}`}
          className={navLinkClassName}
        >
          <span aria-hidden="true">←</span> Anterior
        </Link>
        <div className="flex flex-col items-center gap-1">
          <h2 id="calendario-mes" className="text-xl font-semibold">
            {monthLabel}
          </h2>
          {isSameMonth(month, currentMonth) ? null : (
            <Link
              href="/events"
              className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
            >
              Ir al mes actual
            </Link>
          )}
        </div>
        <Link
          href={getMonthHref(nextMonth)}
          aria-label={`Mes siguiente: ${formatMonthLabel(nextMonth)}`}
          className={navLinkClassName}
        >
          Siguiente <span aria-hidden="true">→</span>
        </Link>
      </div>

      {events.length === 0 ? (
        <p className="mt-4 text-sm opacity-70">No hay eventos programados en {monthLabel}.</p>
      ) : null}

      <table className="mt-6 hidden w-full table-fixed border-collapse sm:table">
        <caption className="sr-only">Eventos de {monthLabel}</caption>
        <thead>
          <tr>
            {WEEKDAYS.map((weekday) => (
              <th
                key={weekday.short}
                scope="col"
                abbr={weekday.long}
                className="pb-2 text-xs font-medium uppercase tracking-wide opacity-70"
              >
                {weekday.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0].date}>
              {week.map((day) => {
                const dayEvents = eventsByDate.get(day.date) ?? [];
                const isToday = day.date === today;
                const isPast = day.date < today;

                return (
                  <td
                    key={day.date}
                    className={`h-28 border border-border p-1.5 align-top ${
                      day.inMonth ? "bg-surface" : "bg-muted/40"
                    }`}
                  >
                    <time
                      dateTime={day.date}
                      aria-current={isToday ? "date" : undefined}
                      className={`inline-flex size-7 items-center justify-center rounded-full text-sm ${
                        isToday
                          ? "bg-primary font-semibold text-primary-foreground"
                          : day.inMonth
                            ? ""
                            : "opacity-40"
                      }`}
                    >
                      {day.day}
                    </time>
                    {dayEvents.length > 0 ? (
                      <ul className="mt-1 flex flex-col gap-1">
                        {dayEvents.map((event) => (
                          <li key={event.id}>
                            <Link
                              href={`/events/${event.id}`}
                              title={event.title}
                              className={`block rounded-md bg-brand px-1.5 py-1 text-xs text-brand-foreground transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                                isPast ? "opacity-60" : ""
                              }`}
                            >
                              <span className="block truncate font-medium">{event.title}</span>
                              <span className="block truncate opacity-85">
                                <LiveAttendeesCount
                                  eventId={event.id}
                                  initialCount={event.attendeesCount}
                                  variant="short"
                                />
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {events.length > 0 ? (
        <ol className="mt-6 flex flex-col gap-3 sm:hidden">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                href={`/events/${event.id}`}
                className={`block rounded-xl border border-border p-4 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  event.date.slice(0, 10) < today ? "opacity-60" : ""
                }`}
              >
                <time
                  dateTime={event.date.slice(0, 10)}
                  className="text-sm uppercase tracking-wide opacity-70"
                >
                  {agendaDateFormatter.format(new Date(event.date))}
                </time>
                <span className="mt-1 block text-lg font-semibold">{event.title}</span>
                <span className="mt-1 block text-sm opacity-80">
                  <LiveAttendeesCount eventId={event.id} initialCount={event.attendeesCount} />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
