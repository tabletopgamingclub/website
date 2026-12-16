"use client";

import { useActionState } from "react";

import type { Activity } from "@/lib/activities";
import { linkActivityAction, type ActivityLinkState } from "./actions";

const initialState: ActivityLinkState = {};

interface LinkActivityFormProps {
  eventId: string;
  activities: Activity[];
}

export function LinkActivityForm({ eventId, activities }: LinkActivityFormProps) {
  const [state, formAction, pending] = useActionState(linkActivityAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="eventId" value={eventId} />
      <label htmlFor="activityId" className="text-sm font-medium">
        Actividad
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <select
          id="activityId"
          name="activityId"
          required
          disabled={pending}
          defaultValue={activities[0]?.id}
          className="min-w-0 flex-1 rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"
        >
          {activities.map((activity) => (
            <option key={activity.id} value={activity.id}>
              {activity.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Vinculando..." : "Vincular"}
        </button>
      </div>
      {state.error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="text-sm text-green-700 dark:text-green-400">
          Actividad vinculada.
        </p>
      ) : null}
    </form>
  );
}
