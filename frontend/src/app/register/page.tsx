import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/register-form";
import { getRoleHomePath } from "@/lib/role-redirect";
import { getCurrentUser } from "@/lib/session";
import { registerAction } from "./actions";

export const metadata: Metadata = {
  title: "Solicitar alta | Club Lúdico",
};

export default async function RegisterPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(getRoleHomePath(user.role));
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <section className="w-full max-w-sm rounded-xl border border-black/10 p-6 shadow-sm dark:border-white/15">
        <h1 className="text-2xl font-semibold">Solicitar alta</h1>
        <p className="mt-1 mb-6 text-sm opacity-70">
          Completá tus datos. Un administrador va a revisar tu solicitud antes de que puedas
          ingresar.
        </p>
        <RegisterForm action={registerAction} />
        <p className="mt-6 text-center text-sm">
          ¿Ya sos miembro?{" "}
          <Link href="/login" className="font-medium underline underline-offset-4">
            Iniciá sesión
          </Link>
        </p>
        <p className="mt-3 text-center text-sm opacity-70">
          <Link href="/" className="underline underline-offset-4 hover:opacity-100">
            Volver al inicio
          </Link>
        </p>
      </section>
    </main>
  );
}
