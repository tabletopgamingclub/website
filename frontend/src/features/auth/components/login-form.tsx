"use client";

import { useActionState, useId } from "react";

import type { LoginFormState } from "@/features/auth/api";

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
          className="rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
        />
        {state.errors?.username ? (
          <p id={usernameErrorId} className="text-sm text-danger">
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
          className="rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
        />
        {state.errors?.password ? (
          <p id={passwordErrorId} className="text-sm text-danger">
            {state.errors.password}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Ingresando..." : "Ingresar"}
      </button>
    </form>
  );
}
