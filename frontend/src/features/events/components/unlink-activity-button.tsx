"use client";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { useActionState } from "react";

import { unlinkActivityAction, type ActivityLinkState } from "../actions";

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
      <Button
        type="submit"
        variant="secondary"
        disabled={pending}
        aria-label={`Desvincular ${activityTitle} de este evento`}
      >
        {pending ? "Desvinculando..." : "Desvincular"}
      </Button>
      {state.error ? <Alert>{state.error}</Alert> : null}
    </form>
  );
}
