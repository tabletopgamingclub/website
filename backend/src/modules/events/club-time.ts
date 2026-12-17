export const CLUB_TIME_ZONE = "America/Argentina/San_Luis";

const clubDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: CLUB_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function startOfClubDay(now: Date): Date {
  return new Date(`${clubDateFormatter.format(now)}T00:00:00.000Z`);
}
