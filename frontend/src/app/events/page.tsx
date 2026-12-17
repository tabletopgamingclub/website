import type { Metadata } from "next";

import EventsCalendarPage from "@/features/events/components/events-calendar-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Calendario de eventos | Club Lúdico",
  description: "Calendario mensual con las fechas y juntadas del Club Lúdico.",
};

export default EventsCalendarPage;
