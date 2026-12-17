import Link from "next/link";
import type { ComponentProps } from "react";

const BASE_BUTTON_CLASSNAME =
  "inline-flex min-h-11 w-fit items-center justify-center rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

export const buttonClassName = `${BASE_BUTTON_CLASSNAME} bg-primary text-primary-foreground hover:opacity-90`;

export const secondaryButtonClassName = `${BASE_BUTTON_CLASSNAME} border border-border-strong hover:bg-muted`;

export const dangerButtonClassName = `${BASE_BUTTON_CLASSNAME} bg-danger text-danger-foreground hover:opacity-90`;

export const dangerOutlineButtonClassName = `${BASE_BUTTON_CLASSNAME} border border-danger/40 text-danger hover:bg-danger/10`;

export const textLinkClassName =
  "inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export type ButtonVariant = "primary" | "secondary" | "danger" | "dangerOutline" | "text";

const VARIANT_CLASSNAMES: Record<Exclude<ButtonVariant, "text">, string> = {
  primary: buttonClassName,
  secondary: secondaryButtonClassName,
  danger: dangerButtonClassName,
  dangerOutline: dangerOutlineButtonClassName,
};

export function getButtonClassName(variant: ButtonVariant = "primary", className = ""): string {
  const baseClassName = variant === "text" ? textLinkClassName : VARIANT_CLASSNAMES[variant];

  return className ? `${baseClassName} ${className}` : baseClassName;
}

interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
}

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return <button type={type} className={getButtonClassName(variant, className)} {...props} />;
}

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
}

export function ButtonLink({ variant = "primary", className = "", ...props }: ButtonLinkProps) {
  return <Link className={getButtonClassName(variant, className)} {...props} />;
}
