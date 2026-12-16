"use client";

import { useActionState, useId } from "react";

import type { LoginFormState } from "@/lib/auth";

export type LoginFormAction = (
  previousState: LoginFormState,
  formData: FormData,
) => Promise<LoginFormState>;

interface LoginFormProps {
  action: LoginFormAction;
  initialState?: LoginFormState;
}

const EMPTY_STATE: LoginFormState = {};

export function LoginForm({ action, initialState = EMPTY_STATE }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const id = useId();
  const usernameId = `${id}-username`;
  const usernameErrorId = `${id}-username-error`;
  const passwordId = `${id}-password`;
  const passwordErrorId = `${id}-password-error`;

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={usernameId} className="text-sm font-medium">
          Usuario
        </label>
        <input
          id={usernameId}
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          aria-invalid={state.errors?.username ? true : undefined}
          aria-describedby={state.errors?.username ? usernameErrorId : undefined}
          className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
        />
        {state.errors?.username ? (
          <p id={usernameErrorId} className="text-sm text-red-600 dark:text-red-400">
            {state.errors.username}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={passwordId} className="text-sm font-medium">
          Contraseña
        </label>
        <input
          id={passwordId}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={state.errors?.password ? true : undefined}
          aria-describedby={state.errors?.password ? passwordErrorId : undefined}
          className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
        />
        {state.errors?.password ? (
          <p id={passwordErrorId} className="text-sm text-red-600 dark:text-red-400">
            {state.errors.password}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Ingresando..." : "Ingresar"}
      </button>
    </form>
  );
}
