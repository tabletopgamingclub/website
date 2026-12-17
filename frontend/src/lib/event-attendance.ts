const CLUB_TIME_ZONE = "America/Argentina/San_Luis";

const clubDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: CLUB_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getClubDate(now = new Date()): string {
  return clubDateFormatter.format(now);
}

export function isPastEventDate(eventDate: string, now = new Date()): boolean {
  return eventDate.slice(0, 10) < getClubDate(now);
}

export function formatAttendeesCount(count: number): string {
  if (count === 0) {
    return "Todavía no hay personas anotadas";
  }

  return count === 1 ? "1 persona anotada" : `${count} personas anotadas`;
}
