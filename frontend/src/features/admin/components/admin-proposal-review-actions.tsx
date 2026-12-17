"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { useActionState } from "react";

import { reviewGlossaryProposalAction, type ProposalReviewState } from "../glossary-actions";

const initialState: ProposalReviewState = {};

interface AdminProposalReviewActionsProps {
  termId: string;
  term: string;
}

export function AdminProposalReviewActions({ termId, term }: AdminProposalReviewActionsProps) {
  const [state, formAction, pending] = useActionState(reviewGlossaryProposalAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="id" value={termId} />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          name="status"
          value="APPROVED"
          disabled={pending}
          aria-label={`Aprobar el término «${term}»`}
        >
          Aprobar
        </Button>
        <Button
          type="submit"
          name="status"
          value="REJECTED"
          variant="dangerOutline"
          disabled={pending}
          aria-label={`Rechazar el término «${term}»`}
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
