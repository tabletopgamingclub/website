"use client";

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
        <button
          type="submit"
          disabled={pending}
          className={
            isAttending
              ? "inline-flex min-h-11 items-center rounded-md border border-border-strong px-4 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
              : "inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          }
        >
          {pending ? "Guardando..." : isAttending ? "Ya no voy" : "Anotarme"}
        </button>
        {isAttending ? (
          <p role="status" className="text-sm font-medium text-success">
            Estás anotado a este evento.
          </p>
        ) : null}
      </div>
      {state.error ? (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
