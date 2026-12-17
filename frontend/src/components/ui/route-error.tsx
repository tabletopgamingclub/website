"use client";

import { useEffect } from "react";

import { Button } from "./button";

interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}

export function RouteError({ error, reset, title = "Algo salió mal" }: RouteErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="contenido" className="flex flex-1 justify-center px-4 py-16 sm:px-6">
      <div role="alert" className="w-full max-w-lg rounded-xl border border-danger/30 p-6">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm opacity-70">
          No pudimos mostrar esta sección. Podés intentar de nuevo o volver a la página anterior.
        </p>
        <Button type="button" onClick={reset} className="mt-4">
          Reintentar
        </Button>
      </div>
    </main>
  );
}
