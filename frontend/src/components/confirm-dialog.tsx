"use client";

import { useActionState, useEffect, type ReactNode } from "react";

import { Modal } from "./modal";

export interface ConfirmActionState {
  error?: string;
  success?: boolean;
}

type ConfirmAction = (state: ConfirmActionState, formData: FormData) => Promise<ConfirmActionState>;

interface ConfirmDialogProps {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  action: ConfirmAction;
  hiddenFields: Record<string, string>;
  onClose: () => void;
  onSuccess: () => void;
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  pendingLabel,
  action,
  hiddenFields,
  onClose,
  onSuccess,
}: ConfirmDialogProps) {
  const [state, formAction, pending] = useActionState(action, {});

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  return (
    <Modal title={title} onClose={onClose} size="sm" dismissible={!pending}>
      <div className="text-sm leading-relaxed opacity-80">{description}</div>

      {state.error ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="mt-6 flex flex-wrap items-center justify-end gap-3">
        {Object.entries(hiddenFields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-md bg-danger px-4 text-sm font-medium text-danger-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? pendingLabel : confirmLabel}
        </button>
      </form>
    </Modal>
  );
}
