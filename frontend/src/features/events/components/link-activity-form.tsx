"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { inputClassName } from "@/components/ui/input";

import type { Activity } from "@/lib/types";
import { linkActivityAction, type ActivityLinkState } from "../actions";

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
          className={`${inputClassName} min-w-0 flex-1`}
        >
          {activities.map((activity) => (
            <option key={activity.id} value={activity.id}>
              {activity.title}
            </option>
          ))}
        </select>
        <Button type="submit" disabled={pending}>
          {pending ? "Vinculando..." : "Vincular"}
        </Button>
      </div>
      {state.error ? <Alert>{state.error}</Alert> : null}
      {state.success ? <Alert tone="success">Actividad vinculada.</Alert> : null}
    </form>
  );
}
