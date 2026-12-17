"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { useActionState } from "react";

import { changeUserApprovalAction, type ApprovalState } from "../approval-actions";

const initialState: ApprovalState = {};

interface AdminRegistrationRequestActionsProps {
  userId: string;
  userName: string;
}

export function AdminRegistrationRequestActions({
  userId,
  userName,
}: AdminRegistrationRequestActionsProps) {
  const [state, formAction, pending] = useActionState(changeUserApprovalAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          name="status"
          value="APPROVED"
          disabled={pending}
          aria-label={`Aprobar la solicitud de ${userName}`}
        >
          Aprobar
        </Button>
        <Button
          type="submit"
          name="status"
          value="REJECTED"
          variant="dangerOutline"
          disabled={pending}
          aria-label={`Rechazar la solicitud de ${userName}`}
        >
          Rechazar
        </Button>
        {pending ? (
          <span role="status" className="text-xs opacity-70">
            Guardando...
          </span>
        ) : null}
      </div>
      {state.error ? <Alert>{state.error}</Alert> : null}
    </form>
  );
}
