"use client";

import { useActionState } from "react";

import { ROLE_LABELS, USER_ROLES, type UserRole } from "@/lib/roles";
import { changeUserRoleAction, type RoleChangeState } from "./role-actions";

const initialState: RoleChangeState = {};

interface UserRoleSelectProps {
  userId: string;
  userName: string;
  role: UserRole;
}

export function UserRoleSelect({ userId, userName, role }: UserRoleSelectProps) {
  const [state, formAction, pending] = useActionState(changeUserRoleAction, initialState);
  const selectId = `role-${userId}`;

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex items-center gap-2">
        <label htmlFor={selectId} className="sr-only">
          Rol de {userName}
        </label>
        <select
          key={role}
          id={selectId}
          name="role"
          defaultValue={role}
          disabled={pending}
          className="rounded-md border border-black/15 bg-transparent px-2 py-1 text-sm dark:border-white/20"
        >
          {USER_ROLES.map((option) => (
            <option key={option} value={option}>
              {ROLE_LABELS[option]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md border border-black/15 px-3 py-1 text-sm font-medium transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
        >
          {pending ? "Guardando..." : "Guardar"}
        </button>
      </div>
      {state.error ? (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="text-xs text-green-700 dark:text-green-400">
          Rol actualizado.
        </p>
      ) : null}
    </form>
  );
}
