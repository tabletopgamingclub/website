import type { ReactNode } from "react";

interface AlertProps {
  children: ReactNode;
  tone?: "danger" | "warning" | "info" | "success";
  className?: string;
}

const TONE_CLASSES = {
  danger: "border-danger/30 bg-danger/10 text-danger",
  warning: "border-warning bg-warning/25",
  info: "border-border bg-surface",
  success: "border-success/30 bg-success/10 text-success",
} as const;

export function Alert({ children, tone = "danger", className = "" }: AlertProps) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`rounded-lg border p-4 text-sm ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, children, className = "" }: EmptyStateProps) {
  return (
    <div className={`rounded-xl border border-dashed border-border-strong p-6 ${className}`}>
      <p className="font-medium">{title}</p>
      {description ? <p className="mt-1 text-sm opacity-70">{description}</p> : null}
      {children}
    </div>
  );
}
