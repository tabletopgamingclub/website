export interface CalendarMonth {
  year: number;
  month: number;
}

export interface CalendarDay {
  date: string;
  day: number;
  inMonth: boolean;
}

export const WEEKDAYS = [
  { short: "lun", long: "lunes" },
  { short: "mar", long: "martes" },
  { short: "mié", long: "miércoles" },
  { short: "jue", long: "jueves" },
  { short: "vie", long: "viernes" },
  { short: "sáb", long: "sábado" },
  { short: "dom", long: "domingo" },
] as const;

const MONTH_PARAM_PATTERN = /^([12]\d{3})-(0[1-9]|1[0-2])$/;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

const monthLabelFormatter = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function parseMonthParam(value: string | string[] | undefined): CalendarMonth | null {
  const match = typeof value === "string" ? MONTH_PARAM_PATTERN.exec(value) : null;

  return match ? { year: Number(match[1]), month: Number(match[2]) } : null;
}

export function toMonthParam({ year, month }: CalendarMonth): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function getMonthOfDate(isoDate: string): CalendarMonth {
  return { year: Number(isoDate.slice(0, 4)), month: Number(isoDate.slice(5, 7)) };
}

export function shiftMonth({ year, month }: CalendarMonth, delta: number): CalendarMonth {
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));

  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

export function isSameMonth(a: CalendarMonth, b: CalendarMonth): boolean {
  return a.year === b.year && a.month === b.month;
}

export function formatMonthLabel({ year, month }: CalendarMonth): string {
  const label = monthLabelFormatter.format(new Date(Date.UTC(year, month - 1, 1)));

  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function buildMonthWeeks({ year, month }: CalendarMonth): CalendarDay[][] {
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const leadingDays = (firstDay.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const weekCount = Math.ceil((leadingDays + daysInMonth) / 7);
  const start = firstDay.getTime() - leadingDays * DAY_IN_MS;

  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const date = new Date(start + (week * 7 + weekday) * DAY_IN_MS);

      return {
        date: toIsoDate(date),
        day: date.getUTCDate(),
        inMonth: date.getUTCMonth() === month - 1,
      };
    }),
  );
}
