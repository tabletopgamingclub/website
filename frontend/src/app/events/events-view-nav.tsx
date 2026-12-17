import Link from "next/link";

type EventsView = "calendar" | "list";

const VIEWS: readonly { value: EventsView; href: string; label: string }[] = [
  { value: "calendar", href: "/events", label: "Calendario" },
  { value: "list", href: "/events/list", label: "Lista" },
];

interface EventsViewNavProps {
  current: EventsView;
}

export function EventsViewNav({ current }: EventsViewNavProps) {
  return (
    <nav
      aria-label="Vista de eventos"
      className="mt-6 inline-flex gap-1 rounded-lg border border-border p-1 text-sm"
    >
      {VIEWS.map((view) => {
        const isCurrent = view.value === current;

        return (
          <Link
            key={view.value}
            href={view.href}
            aria-current={isCurrent ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              isCurrent ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            }`}
          >
            {view.label}
          </Link>
        );
      })}
    </nav>
  );
}
