"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { selectClassName } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import { Modal } from "@/components/modal";
import { ROLE_LABELS, USER_ROLES, type UserRole } from "@/lib/roles";
import { changeUserRoleAction, type RoleChangeState } from "../role-actions";

interface AdminUserRoleSelectProps {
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
}: AdminUserRoleSelectProps & { onCancel: () => void; onSuccess: () => void }) {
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
          className={selectClassName}
          data-modal-autofocus
        >
          {USER_ROLES.map((option) => (
            <option key={option} value={option}>
              {ROLE_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      {state.error ? <Alert>{state.error}</Alert> : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : "Guardar rol"}
        </Button>
      </div>
    </form>
  );
}

export function AdminUserRoleSelect({ userId, userName, role }: AdminUserRoleSelectProps) {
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
