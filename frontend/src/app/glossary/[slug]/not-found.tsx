import Link from "next/link";

import { buttonClassName } from "@/components/ui/button";

export default function GlossaryTermNotFound() {
  return (
    <main id="contenido" className="flex flex-1 justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-lg">
        <h1 className="text-3xl font-semibold">Término no encontrado</h1>
        <p className="mt-2 text-sm opacity-70">
          El término que buscás no existe o todavía no fue aprobado.
        </p>
        <Link href="/glossary" className={`${buttonClassName} mt-6`}>
          Volver al glosario
        </Link>
      </div>
    </main>
  );
}
