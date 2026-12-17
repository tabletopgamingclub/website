"use client";

import { useActionState } from "react";

import { unlinkActivityAction, type ActivityLinkState } from "../admin-actions";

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
        className="rounded-md border border-border-strong px-3 py-1 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Desvinculando..." : "Desvincular"}
      </button>
      {state.error ? (
        <p role="alert" className="text-xs text-danger">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
