"use client";

import { useActionState, useEffect, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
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

      {state.error ? <Alert className="mt-3">{state.error}</Alert> : null}

      <form action={formAction} className="mt-6 flex flex-wrap items-center justify-end gap-3">
        {Object.entries(hiddenFields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <Button type="button" variant="secondary" onClick={onClose} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" variant="danger" disabled={pending}>
          {pending ? pendingLabel : confirmLabel}
        </Button>
      </form>
    </Modal>
  );
}
