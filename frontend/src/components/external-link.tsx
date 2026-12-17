import { getExternalUrlHost } from "@/lib/glossary-display";

interface ExternalLinkProps {
  href: string;
  className?: string;
}

export function ExternalLink({ href, className = "" }: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 rounded-md text-sm font-medium underline underline-offset-4 opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      Más información en {getExternalUrlHost(href)}
      <span aria-hidden="true">↗</span>
      <span className="sr-only">(se abre en otra pestaña)</span>
    </a>
  );
}
