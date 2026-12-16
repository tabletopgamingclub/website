"use client";

import { useActionState } from "react";

import { unlinkActivityAction, type ActivityLinkState } from "./actions";

const initialState: ActivityLinkState = {};

interface UnlinkActivityButtonProps {
  eventId: string;
  activityId: string;
  activityTitle: string;
}

export function UnlinkActivityButton({
  eventId,
  activityId,
  activityTitle,
}: UnlinkActivityButtonProps) {
  const [state, formAction, pending] = useActionState(unlinkActivityAction, initialState);

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="activityId" value={activityId} />
      <button
        type="submit"
        disabled={pending}
        aria-label={`Desvincular ${activityTitle} de este evento`}
        className="rounded-md border border-black/15 px-3 py-1 text-sm font-medium transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
      >
        {pending ? "Desvinculando..." : "Desvincular"}
      </button>
      {state.error ? (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
