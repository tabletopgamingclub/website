import Link from "next/link";
import type { ComponentProps } from "react";

export const buttonClassName =
  "inline-flex min-h-11 w-fit items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const textLinkClassName =
  "inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: "primary" | "text";
}

export function ButtonLink({ variant = "primary", className = "", ...props }: ButtonLinkProps) {
  return (
    <Link
      className={`${variant === "primary" ? buttonClassName : textLinkClassName} ${className}`}
      {...props}
    />
  );
}
