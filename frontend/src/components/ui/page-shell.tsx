import type { ReactNode } from "react";

import { BackLink } from "@/components/back-link";

interface PageShellProps {
  children: ReactNode;
  width?: "sm" | "md" | "lg" | "xl";
  back?: { href: string; label: string };
}

const WIDTH_CLASSES = {
  sm: "max-w-md",
  md: "max-w-2xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
} as const;

export function PageShell({ children, width = "lg", back }: PageShellProps) {
  return (
    <main id="contenido" className="flex flex-1 justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className={`w-full ${WIDTH_CLASSES[width]}`}>
        {back ? <BackLink href={back.href} label={back.label} className="mb-4" /> : null}
        {children}
      </div>
    </main>
  );
}

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="text-sm uppercase tracking-wide opacity-70">{eyebrow}</p> : null}
        <h1 className={`${eyebrow ? "mt-2 " : ""}text-3xl font-semibold tracking-tight`}>
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-70">{description}</p>
        ) : null}
      </div>
      {actions}
    </div>
  );
}
