import type { Metadata } from "next";

import { BackLink } from "@/components/back-link";
import { requireSession } from "@/lib/guards";
import { getUserPanelPath } from "@/lib/user-paths";
import { EditProfileSection } from "@/features/profile/components/edit-profile-form";

export const metadata: Metadata = {
  title: "Editar perfil | Club Lúdico",
};

export default async function ProfilePage() {
  const { user } = await requireSession();

  return (
    <main id="contenido" className="flex flex-1 justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <BackLink href={getUserPanelPath()} label="Volver a mi panel" className="mb-4" />
        <p className="text-sm uppercase tracking-wide opacity-70">Mi panel</p>
        <h1 className="mt-2 text-3xl font-semibold">Editar perfil</h1>
        <p className="mt-2 text-sm opacity-70">
          Actualizá cómo te ven las demás personas del club.
        </p>

        <section className="mt-6 rounded-xl border border-border p-6 shadow-sm">
          <EditProfileSection name={user.name} username={user.username} />
        </section>
      </div>
    </main>
  );
}
