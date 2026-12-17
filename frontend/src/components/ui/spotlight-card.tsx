"use client";

import type { PointerEvent, ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

function handlePointerMove(event: PointerEvent<HTMLElement>): void {
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();

  card.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
  card.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
}

export function SpotlightCard({ children, className = "" }: SpotlightCardProps) {
  return (
    <article
      onPointerMove={handlePointerMove}
      className={`group relative isolate overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(360px circle at var(--spotlight-x, 50%) var(--spotlight-y, 50%), color-mix(in oklab, var(--color-accent) 16%, transparent), transparent 70%)",
        }}
      />
      {children}
    </article>
  );
}
