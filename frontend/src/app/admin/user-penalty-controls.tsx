"use client";

import { useActionState, useState } from "react";

import type { ActivePenalty } from "@/lib/backend";
import { applyPenaltyAction, revokePenaltyAction, type PenaltyActionState } from "./actions";

const initialState: PenaltyActionState = {};

interface UserPenaltyControlsProps {
  userId: string;
  userName: string;
  isAdminUser: boolean;
  activePenalty?: ActivePenalty | null;
}

export function UserPenaltyControls({
  userId,
  userName,
  isAdminUser,
  activePenalty,
}: UserPenaltyControlsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [applyState, applyAction, applyPending] = useActionState(
    applyPenaltyAction,
    initialState,
  );
  const [revokeState, revokeAction, revokePending] = useActionState(
    revokePenaltyAction,
    initialState,
  );

  if (isAdminUser) {
    return <span className="text-xs opacity-50">No aplica</span>;
  }

  if (activePenalty) {
    return (
      <div className="flex flex-col gap-1.5">
        <form action={revokeAction}>
          <input type="hidden" name="userId" value={userId} />
          <input type="hidden" name="penaltyId" value={activePenalty.id} />
          <button
            type="submit"
            disabled={revokePending}
            className="rounded-md border border-black/20 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-black/5 disabled:opacity-50 dark:border-white/25 dark:hover:bg-white/10"
          >
            {revokePending ? "Levantando..." : "Levantar sanción"}
          </button>
        </form>
        {revokeState.error ? (
          <p className="text-xs text-red-600 dark:text-red-400">{revokeState.error}</p>
        ) : null}
      </div>
    );
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
      >
        Sancionar
      </button>
    );
  }

  return (
    <form
      action={async (formData) => {
        await applyAction(formData);
        setIsOpen(false);
      }}
      className="flex min-w-60 flex-col gap-2 rounded-lg border border-black/15 p-3 dark:border-white/20"
    >
      <p className="text-xs font-medium">Sancionar a {userName}</p>
      <input type="hidden" name="userId" value={userId} />

      <div className="flex flex-col gap-1">
        <label htmlFor={`reason-${userId}`} className="text-xs opacity-75">
          Motivo
        </label>
        <select
          id={`reason-${userId}`}
          name="reason"
          defaultValue="Uso indebido al crear actividades"
          className="rounded-md border border-black/15 bg-background px-2 py-1.5 text-xs dark:border-white/20"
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

      <div className="flex flex-col gap-1">
        <label htmlFor={`days-${userId}`} className="text-xs opacity-75">
          Duración
        </label>
        <select
          id={`days-${userId}`}
          name="durationDays"
          defaultValue="7"
          className="rounded-md border border-black/15 bg-background px-2 py-1.5 text-xs dark:border-white/20"
        >
          <option value="1">1 día</option>
          <option value="3">3 días</option>
          <option value="7">7 días</option>
          <option value="14">14 días</option>
          <option value="30">30 días</option>
        </select>
      </div>

      {applyState.error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{applyState.error}</p>
      ) : null}

      <div className="mt-1 flex items-center gap-2">
        <button
          type="submit"
          disabled={applyPending}
          className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {applyPending ? "Aplicando..." : "Confirmar"}
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="text-xs underline underline-offset-2 opacity-70 hover:opacity-100"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}