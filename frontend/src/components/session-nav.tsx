"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";

export interface SessionNavUser {
  name: string;
}

interface SessionNavProps {
  user: SessionNavUser | null;
  panelHref: string;
  logoutAction: () => Promise<void>;
}

const ctaLinkClassName =
  "inline-flex min-h-11 items-center rounded-md bg-foreground px-4 text-sm font-medium whitespace-nowrap text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const registerLinkClassName =
  "hidden min-h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:inline-flex";

const logoutButtonClassName =
  "inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-60";

function LogoutButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={logoutButtonClassName}>
      {pending ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}

export function SessionNav({ user, panelHref, logoutAction }: SessionNavProps) {
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/register" className={registerLinkClassName}>
          Registrarse
        </Link>
        <Link href="/login" className={ctaLinkClassName}>
          Iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href={panelHref} title="Ir a mi panel" className={ctaLinkClassName}>
        <span className="block max-w-32 truncate sm:max-w-48">{user.name}</span>
      </Link>
      <form action={logoutAction}>
        <LogoutButton />
      </form>
    </div>
  );
}
