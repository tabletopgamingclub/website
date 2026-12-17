"use client";

import { useActionState, useId, useRef, useState } from "react";

import { deleteEventAction, type DeleteEventState } from "./actions";

const initialState: DeleteEventState = {};

interface DeleteEventButtonProps {
  eventId: string;
  eventTitle: string;
}

export function DeleteEventButton({ eventId, eventTitle }: DeleteEventButtonProps) {
  const [state, formAction, pending] = useActionState(deleteEventAction, initialState);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState(false);
  const titleId = useId();

  function openConfirmation() {
    setConfirming(true);

    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }

  function closeConfirmation() {
    setConfirming(false);
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={openConfirmation}
        className="text-sm text-danger underline underline-offset-4 opacity-80 hover:opacity-100"
      >
        Eliminar
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setConfirming(false)}
        aria-labelledby={titleId}
        className="m-auto w-full max-w-md rounded-xl border border-border-strong bg-background p-6 shadow-lg"
      >
        <h2 id={titleId} className="text-lg font-semibold">
          ¿Eliminar el evento?
        </h2>
        <p className="mt-2 text-sm leading-relaxed opacity-80">
          Se eliminará “{eventTitle}” y sus vínculos con actividades. Las actividades no se borran.
        </p>

        {confirming && state.error ? (
          <p role="alert" className="mt-3 text-sm text-danger">
            {state.error}
          </p>
        ) : null}

        <form action={formAction} className="mt-6 flex items-center justify-end gap-4">
          <input type="hidden" name="eventId" value={eventId} />
          <button
            type="button"
            onClick={closeConfirmation}
            disabled={pending}
            className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-danger px-4 py-2 text-sm font-medium text-danger-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Eliminando..." : "Eliminar"}
          </button>
        </form>
      </dialog>
    </>
  );
}
