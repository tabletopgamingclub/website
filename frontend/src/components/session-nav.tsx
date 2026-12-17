"use client";

import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { LogoutButton } from "@/features/auth/components/logout-button";

export interface SessionNavUser {
  name: string;
}

interface SessionNavProps {
  user: SessionNavUser | null;
  panelHref: string;
  logoutAction: () => Promise<void>;
}

const registerLinkClassName =
  "hidden min-h-11 items-center rounded-md px-2 text-sm font-medium whitespace-nowrap transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:inline-flex";

export function SessionNav({ user, panelHref, logoutAction }: SessionNavProps) {
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/register" className={registerLinkClassName}>
          Registrarse
        </Link>
        <ButtonLink href="/login" className="whitespace-nowrap">
          Iniciar sesión
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <ButtonLink href={panelHref} title="Ir a mi panel" className="whitespace-nowrap">
        <span className="block max-w-32 truncate sm:max-w-48">{user.name}</span>
      </ButtonLink>
      <form action={logoutAction}>
        <LogoutButton variant="text" />
      </form>
    </div>
  );
}
