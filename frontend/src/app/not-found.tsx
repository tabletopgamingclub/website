import Link from "next/link";

import { buttonClassName } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="contenido" className="flex flex-1 justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-lg">
        <p className="text-sm uppercase tracking-wide opacity-70">Error 404</p>
        <h1 className="mt-2 text-3xl font-semibold">No encontramos esta página</h1>
        <p className="mt-2 text-sm opacity-70">
          Puede que el enlace haya cambiado o que el recurso ya no exista.
        </p>
        <Link href="/" className={`${buttonClassName} mt-6`}>
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
