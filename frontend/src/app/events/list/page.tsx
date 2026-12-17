import type { Metadata } from "next";

import EventsListPage from "@/features/events/components/events-list-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Próximos eventos | Club Lúdico",
  description: "Fechas y juntadas del Club Lúdico, con las actividades de cada una.",
};

export default EventsListPage;
