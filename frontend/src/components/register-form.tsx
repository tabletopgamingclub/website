"use client";

import { useActionState, useId } from "react";

import type { RegisterFormState } from "@/lib/types";

export type RegisterFormAction = (
  previousState: RegisterFormState,
  formData: FormData,
) => Promise<RegisterFormState>;

interface RegisterFormProps {
  action: RegisterFormAction;
  initialState?: RegisterFormState;
}

type FieldName = keyof NonNullable<RegisterFormState["errors"]>;

interface FieldConfig {
  name: FieldName;
  label: string;
  type: "text" | "password";
  autoComplete: string;
  hint?: string;
}

const FIELDS: readonly FieldConfig[] = [
  { name: "name", label: "Nombre", type: "text", autoComplete: "name" },
  {
    name: "username",
    label: "Usuario",
    type: "text",
    autoComplete: "username",
    hint: "Entre 3 y 32 caracteres: letras, números, puntos, guiones y guiones bajos.",
  },
  {
    name: "password",
    label: "Contraseña",
    type: "password",
    autoComplete: "new-password",
    hint: "Entre 8 y 128 caracteres.",
  },
  {
    name: "passwordConfirmation",
    label: "Repetir contraseña",
    type: "password",
    autoComplete: "new-password",
  },
];

const EMPTY_STATE: RegisterFormState = {};

const inputClassName =
  "rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50";

function getDefaultValue(state: RegisterFormState, name: FieldName): string | undefined {
  if (name === "username" || name === "name") {
    return state.values?.[name] ?? "";
  }

  return undefined;
}

export function RegisterForm({ action, initialState = EMPTY_STATE }: RegisterFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const id = useId();

  if (state.success) {
    return (
      <div
        role="status"
        className="rounded-md border border-green-600/25 bg-green-600/10 p-4 text-sm text-green-900 dark:text-green-200"
      >
        <p className="font-semibold">Tu solicitud fue enviada.</p>
        <p className="mt-1">
          Un administrador la va a revisar. Cuando la apruebe vas a poder iniciar sesión con tu
          usuario y contraseña.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {FIELDS.map((field) => {
        const inputId = `${id}-${field.name}`;
        const errorId = `${inputId}-error`;
        const hintId = `${inputId}-hint`;
        const error = state.errors?.[field.name];
        const describedBy = [field.hint ? hintId : null, error ? errorId : null]
          .filter(Boolean)
          .join(" ");

        return (
          <div key={field.name} className="flex flex-col gap-1.5">
            <label htmlFor={inputId} className="text-sm font-medium">
              {field.label}
            </label>
            <input
              id={inputId}
              name={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              autoCapitalize={field.name === "username" ? "none" : undefined}
              spellCheck={field.name === "username" ? false : undefined}
              required
              defaultValue={getDefaultValue(state, field.name)}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy || undefined}
              className={inputClassName}
            />
            {field.hint ? (
              <p id={hintId} className="text-xs opacity-60">
                {field.hint}
              </p>
            ) : null}
            {error ? (
              <p id={errorId} className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}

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
        {pending ? "Enviando..." : "Enviar solicitud"}
      </button>
    </form>
  );
}
