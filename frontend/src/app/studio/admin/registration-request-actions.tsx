"use client";

import { useActionState } from "react";

import { changeUserApprovalAction, type ApprovalState } from "./approval-actions";

const initialState: ApprovalState = {};

const approveButtonClassName =
  "rounded-md bg-foreground px-3 py-1 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60";

const rejectButtonClassName =
  "rounded-md border border-red-600/40 px-3 py-1 text-sm font-medium text-red-700 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-300";

interface RegistrationRequestActionsProps {
  userId: string;
  userName: string;
}

export function RegistrationRequestActions({ userId, userName }: RegistrationRequestActionsProps) {
  const [state, formAction, pending] = useActionState(changeUserApprovalAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          name="status"
          value="APPROVED"
          disabled={pending}
          aria-label={`Aprobar la solicitud de ${userName}`}
          className={approveButtonClassName}
        >
          Aprobar
        </button>
        <button
          type="submit"
          name="status"
          value="REJECTED"
          disabled={pending}
          aria-label={`Rechazar la solicitud de ${userName}`}
          className={rejectButtonClassName}
        >
          Rechazar
        </button>
        {pending ? (
          <span role="status" className="text-xs opacity-70">
            Guardando...
          </span>
        ) : null}
      </div>
      {state.error ? (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
