"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { selectClassName } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Modal } from "@/components/modal";
import type { ActivePenalty } from "@/lib/types";
import {
  applyPenaltyAction,
  revokePenaltyAction,
  type PenaltyActionState,
} from "../penalty-actions";

interface AdminUserPenaltyControlsProps {
  userId: string;
  userName: string;
  isAdminUser: boolean;
  activePenalty?: ActivePenalty | null;
}

function ApplyPenaltyForm({
  userId,
  userName,
  onCancel,
  onSuccess,
}: {
  userId: string;
  userName: string;
  onCancel: () => void;
  onSuccess: () => void;
}) {
  const [state, formAction, pending] = useActionState(applyPenaltyAction, {} as PenaltyActionState);

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="userId" value={userId} />

      <p className="text-sm opacity-80">
        La sanción impide que {userName} pueda crear actividades mientras esté vigente.
      </p>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`reason-${userId}`} className="text-sm font-medium">
          Motivo
        </label>
        <select
          id={`reason-${userId}`}
          name="reason"
          defaultValue="Uso indebido al crear actividades"
          disabled={pending}
          className={selectClassName}
          data-modal-autofocus
        >
          <option value="Uso indebido al crear actividades">
            Uso indebido al crear actividades
          </option>
          <option value="Spam o contenido inapropiado">Spam o contenido inapropiado</option>
          <option value="Incumplimiento de normas del club">
            Incumplimiento de normas del club
          </option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`days-${userId}`} className="text-sm font-medium">
          Duración
        </label>
        <select
          id={`days-${userId}`}
          name="durationDays"
          defaultValue="7"
          disabled={pending}
          className={selectClassName}
        >
          <option value="1">1 día</option>
          <option value="3">3 días</option>
          <option value="7">7 días</option>
          <option value="14">14 días</option>
          <option value="30">30 días</option>
        </select>
      </div>

      {state.error ? <Alert>{state.error}</Alert> : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" variant="danger" disabled={pending}>
          {pending ? "Aplicando..." : "Confirmar sanción"}
        </Button>
      </div>
    </form>
  );
}

export function AdminUserPenaltyControls({
  userId,
  userName,
  isAdminUser,
  activePenalty,
}: Readonly<AdminUserPenaltyControlsProps>) {
  const router = useRouter();
  const [isApplying, setIsApplying] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);

  if (isAdminUser) {
    return <span className="text-xs opacity-50">No aplica</span>;
  }

  return (
    <>
      {activePenalty ? (
        <Button type="button" variant="secondary" onClick={() => setIsRevoking(true)}>
          Levantar sanción
        </Button>
      ) : (
        <Button type="button" variant="danger" onClick={() => setIsApplying(true)}>
          Sancionar
        </Button>
      )}

      {isApplying ? (
        <Modal
          title={`Sancionar a ${userName}`}
          description="Elegí el motivo y cuánto durará la sanción."
          onClose={() => setIsApplying(false)}
          size="sm"
        >
          <ApplyPenaltyForm
            key={`apply-penalty-${userId}`}
            userId={userId}
            userName={userName}
            onCancel={() => setIsApplying(false)}
            onSuccess={() => {
              setIsApplying(false);
              router.refresh();
            }}
          />
        </Modal>
      ) : null}

      {activePenalty && isRevoking ? (
        <ConfirmDialog
          title="¿Levantar la sanción?"
          description={
            <>
              Se levantará la sanción de {userName} (“{activePenalty.reason}”). Podrá volver a crear
              actividades.
            </>
          }
          confirmLabel="Levantar sanción"
          pendingLabel="Levantando..."
          action={revokePenaltyAction}
          hiddenFields={{ userId, penaltyId: activePenalty.id }}
          onClose={() => setIsRevoking(false)}
          onSuccess={() => {
            setIsRevoking(false);
            router.refresh();
          }}
        />
      ) : null}
    </>
  );
}
