"use client";

import { useActionState } from "react";

import { changeUserApprovalAction, type ApprovalState } from "../approval-actions";

const initialState: ApprovalState = {};

const approveButtonClassName =
  "rounded-md bg-primary px-3 py-1 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60";

const rejectButtonClassName =
  "rounded-md border border-danger/40 px-3 py-1 text-sm font-medium text-danger transition-colors hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-60";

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
        <p role="alert" className="text-xs text-danger">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
