import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getOwnActivitiesRequest, type Activity } from "@/lib/activities";
import { isUnauthorizedError } from "@/lib/api-errors";
import { requireOwnPanel } from "@/lib/guards";
import { getUserPanelPath } from "@/lib/user-paths";
import { CreateActivityForm } from "./create-activity-form";

export const metadata: Metadata = {
  title: "Mis actividades | Club Lúdico",
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

async function loadActivities(token: string): Promise<Activity[]> {
  try {
    return await getOwnActivitiesRequest(token);
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect("/login");
    }

    throw error;
  }
}

export default async function ActivitiesPage({ params }: PageProps<"/u/[username]/activities">) {
  const { username } = await params;
  const { token, user } = await requireOwnPanel(username);
  const activities = await loadActivities(token);

  return (
    <main className="flex flex-1 justify-center px-6 py-16">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-wide opacity-60">Mi panel</p>
            <h1 className="mt-2 text-3xl font-semibold">Mis actividades</h1>
          </div>
          <Link
            href={getUserPanelPath(user.username)}
            className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            Volver al panel
          </Link>
        </div>

        <p className="-mt-6 text-sm opacity-70">
          Para sumar una actividad a una juntada, abrí el evento desde{" "}
          <Link href="/events" className="underline underline-offset-4">
            Próximos eventos
          </Link>{" "}
          y vinculala desde su detalle.
        </p>

        <section className="rounded-xl border border-black/10 p-6 shadow-sm dark:border-white/15">
          <h2 className="mb-4 text-lg font-semibold">Crear una actividad</h2>
          <CreateActivityForm />
        </section>

        <section>
          <h2 className="text-lg font-semibold">Actividades creadas</h2>
          {activities.length === 0 ? (
            <p className="mt-4 text-sm opacity-70">Todavía no creaste ninguna actividad.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {activities.map((activity) => (
                <li
                  key={activity.id}
                  className="rounded-xl border border-black/10 p-4 dark:border-white/15"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium">{activity.title}</h3>
                    <p className="text-xs opacity-60">
                      {dateFormatter.format(new Date(activity.createdAt))}
                    </p>
                  </div>
                  <p className="mt-2 text-sm whitespace-pre-line opacity-80">
                    {activity.description}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
