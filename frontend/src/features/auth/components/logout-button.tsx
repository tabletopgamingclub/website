"use client";

import { useFormStatus } from "react-dom";

import { secondaryButtonClassName } from "@/components/ui/button";

const textButtonClassName =
  "inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

interface LogoutButtonProps {
  variant?: "secondary" | "text";
}

export function LogoutButton({ variant = "secondary" }: LogoutButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={variant === "text" ? textButtonClassName : secondaryButtonClassName}
    >
      {pending ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
