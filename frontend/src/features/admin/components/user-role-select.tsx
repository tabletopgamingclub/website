"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import { Modal } from "@/components/modal";
import { ROLE_LABELS, USER_ROLES, type UserRole } from "@/lib/roles";
import { changeUserRoleAction, type RoleChangeState } from "../role-actions";

interface UserRoleSelectProps {
  userId: string;
  userName: string;
  role: UserRole;
}

function RoleChangeForm({
  userId,
  userName,
  role,
  onCancel,
  onSuccess,
}: UserRoleSelectProps & { onCancel: () => void; onSuccess: () => void }) {
  const [state, formAction, pending] = useActionState(changeUserRoleAction, {} as RoleChangeState);
  const selectId = `role-${userId}`;

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={selectId} className="text-sm font-medium">
          Rol de {userName}
        </label>
        <select
          id={selectId}
          name="role"
          defaultValue={role}
          disabled={pending}
          className="rounded-md border border-border-strong bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          data-modal-autofocus
        >
          {USER_ROLES.map((option) => (
            <option key={option} value={option}>
              {ROLE_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-md border border-border-strong px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Guardando..." : "Guardar rol"}
        </button>
      </div>
    </form>
  );
}

export function UserRoleSelect({ userId, userName, role }: UserRoleSelectProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex flex-col items-start gap-1">
      <span className="text-sm">{ROLE_LABELS[role]}</span>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded-md text-xs underline underline-offset-4 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Cambiar rol
      </button>
      {isOpen ? (
        <Modal
          title="Cambiar rol"
          description="Definí si esta persona tendrá permisos de administración o será miembro."
          onClose={() => setIsOpen(false)}
          size="sm"
        >
          <RoleChangeForm
            key={`role-${userId}`}
            userId={userId}
            userName={userName}
            role={role}
            onCancel={() => setIsOpen(false)}
            onSuccess={() => {
              setIsOpen(false);
              router.refresh();
            }}
          />
        </Modal>
      ) : null}
    </div>
  );
}
