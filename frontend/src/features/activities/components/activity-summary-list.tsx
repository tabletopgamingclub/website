import Link from "next/link";

import { GlossaryTermChips } from "@/features/glossary/components/glossary-term-chips";
import type { Activity } from "@/lib/types";
import { getStudioActivitiesPath } from "@/lib/user-paths";

interface ActivitySummaryListProps {
  activities: Activity[];
}

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

export function ActivitySummaryList({ activities }: ActivitySummaryListProps) {
  return (
    <ul className="flex flex-col gap-3">
      {activities.map((activity) => (
        <li key={activity.id} className="rounded-xl border border-border p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-medium">{activity.title}</h3>
            <p className="text-xs opacity-70">
              {dateFormatter.format(new Date(activity.createdAt))}
            </p>
          </div>
          <p className="mt-2 line-clamp-3 text-sm whitespace-pre-line opacity-80">
            {activity.description}
          </p>
          <GlossaryTermChips terms={activity.glossaryTerms} className="mt-3" />
          <div className="mt-3">
            <Link
              href={`${getStudioActivitiesPath()}#actividad-${encodeURIComponent(activity.id)}`}
              className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Gestionar actividad
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
