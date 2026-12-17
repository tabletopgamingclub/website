"use client";

import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { inputClassName } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import { updateProfileAction, type ProfileFormState } from "@/features/auth/actions";

const initialState: ProfileFormState = {};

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
          <p id="name-error" className="text-sm text-danger">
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
          <p id="username-error" className="text-sm text-danger">
            {state.errors.username}
          </p>
        ) : null}
      </div>

      {state.message ? <Alert>{state.message}</Alert> : null}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : "Guardar cambios"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

interface EditProfileSectionProps {
  name: string;
  username: string;
}

export function EditProfileSection({ name, username }: EditProfileSectionProps) {
  const router = useRouter();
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
          router.refresh();
        }}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {saved ? <Alert tone="success">Perfil actualizado.</Alert> : null}
      <Button
        type="button"
        variant="secondary"
        onClick={() => {
          setSaved(false);
          setIsEditing(true);
        }}
      >
        Editar datos del perfil
      </Button>
    </div>
  );
}
