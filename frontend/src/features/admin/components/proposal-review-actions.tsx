"use client";

import { useActionState } from "react";

import { reviewGlossaryProposalAction, type ProposalReviewState } from "../glossary-actions";

const initialState: ProposalReviewState = {};

const approveButtonClassName =
  "inline-flex min-h-11 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

const rejectButtonClassName =
  "inline-flex min-h-11 items-center rounded-md border border-danger/40 px-3 text-sm font-medium text-danger transition-colors hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

interface ProposalReviewActionsProps {
  termId: string;
  term: string;
}

export function ProposalReviewActions({ termId, term }: ProposalReviewActionsProps) {
  const [state, formAction, pending] = useActionState(reviewGlossaryProposalAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="id" value={termId} />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          name="status"
          value="APPROVED"
          disabled={pending}
          aria-label={`Aprobar el término «${term}»`}
          className={approveButtonClassName}
        >
          Aprobar
        </button>
        <button
          type="submit"
          name="status"
          value="REJECTED"
          disabled={pending}
          aria-label={`Rechazar el término «${term}»`}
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
