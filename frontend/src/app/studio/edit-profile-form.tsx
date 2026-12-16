"use client";

import { useActionState, useEffect, useState } from "react";

import { updateProfileAction, type ProfileFormState } from "./actions";

const initialState: ProfileFormState = {};

const inputClassName =
  "rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50";

const secondaryButtonClassName =
  "rounded-md border border-black/15 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10";

interface EditProfileFormProps {
  name: string;
  username: string;
  onSaved: () => void;
  onCancel: () => void;
}

function EditProfileForm({ name, username, onSaved, onCancel }: EditProfileFormProps) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialState);

  useEffect(() => {
    if (state.success) {
      onSaved();
    }
  }, [state.success, onSaved]);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Nombre
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          defaultValue={state.values?.name ?? name}
          aria-invalid={state.errors?.name ? true : undefined}
          aria-describedby={state.errors?.name ? "name-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.name ? (
          <p id="name-error" className="text-sm text-red-600 dark:text-red-400">
            {state.errors.name}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="username" className="text-sm font-medium">
          Usuario
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          defaultValue={state.values?.username ?? username}
          aria-invalid={state.errors?.username ? true : undefined}
          aria-describedby={state.errors?.username ? "username-error" : undefined}
          className={inputClassName}
        />
        {state.errors?.username ? (
          <p id="username-error" className="text-sm text-red-600 dark:text-red-400">
            {state.errors.username}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Guardando..." : "Guardar cambios"}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButtonClassName}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

interface EditProfileSectionProps {
  name: string;
  username: string;
}

export function EditProfileSection({ name, username }: EditProfileSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  if (isEditing) {
    return (
      <EditProfileForm
        name={name}
        username={username}
        onSaved={() => {
          setIsEditing(false);
          setSaved(true);
        }}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {saved ? (
        <p role="status" className="text-sm text-green-700 dark:text-green-400">
          Perfil actualizado.
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => {
          setSaved(false);
          setIsEditing(true);
        }}
        className={secondaryButtonClassName}
      >
        Editar datos del perfil
      </button>
    </div>
  );
}
