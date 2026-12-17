"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { useActionState } from "react";

import { changeAttendanceAction, type AttendanceState } from "../actions";

const initialState: AttendanceState = {};

interface AttendanceButtonProps {
  eventId: string;
  isAttending: boolean;
}

export function AttendanceButton({ eventId, isAttending }: AttendanceButtonProps) {
  const [state, formAction, pending] = useActionState(changeAttendanceAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="intent" value={isAttending ? "leave" : "attend"} />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant={isAttending ? "secondary" : "primary"} disabled={pending}>
          {pending ? "Guardando..." : isAttending ? "Ya no voy" : "Anotarme"}
        </Button>
        {isAttending ? (
          <p role="status" className="text-sm font-medium text-success">
            Estás anotado a este evento.
          </p>
        ) : null}
      </div>
      {state.error ? <Alert>{state.error}</Alert> : null}
    </form>
  );
}
