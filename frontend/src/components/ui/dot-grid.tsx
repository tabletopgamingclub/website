interface DotGridProps {
  className?: string;
}

export function DotGrid({ className = "" }: DotGridProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none bg-[radial-gradient(var(--color-border-strong)_1.2px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] bg-[size:24px_24px] opacity-50 ${className}`}
    />
  );
}
