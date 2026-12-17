import Link from "next/link";

interface StudioActionCardProps {
  href: string;
  title: string;
  description: string;
  meta?: string;
  variant?: "default" | "primary";
}

const baseClassName =
  "group flex min-h-11 items-start justify-between gap-3 rounded-xl border p-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const variantClassName = {
  default: "border-border hover:bg-muted",
  primary: "border-primary bg-primary text-primary-foreground hover:opacity-90",
};

export function StudioActionCard({
  href,
  title,
  description,
  meta,
  variant = "default",
}: StudioActionCardProps) {
  return (
    <Link href={href} className={`${baseClassName} ${variantClassName[variant]}`}>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        <span
          className={`mt-1 block text-sm ${variant === "primary" ? "opacity-90" : "opacity-70"}`}
        >
          {description}
        </span>
        {meta ? <span className="mt-2 block text-xs font-medium opacity-80">{meta}</span> : null}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="mt-0.5 size-4 shrink-0 opacity-70 transition-transform group-hover:translate-x-0.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </Link>
  );
}
