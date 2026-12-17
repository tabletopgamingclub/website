"use server";

import { redirect } from "next/navigation";

import { handleActionError } from "@/lib/action-errors";
import { loginRequest, type LoginFormState } from "@/features/auth/api";
import { getRoleHomePath } from "@/lib/role-redirect";
import { setSession } from "@/lib/session";

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 32;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

export async function loginAction(
  _previousState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const username = readField(formData, "username").trim();
  const password = readField(formData, "password");
  const errors: NonNullable<LoginFormState["errors"]> = {};

  if (username.length === 0) {
    errors.username = "El usuario es obligatorio.";
  } else if (username.length < USERNAME_MIN_LENGTH || username.length > USERNAME_MAX_LENGTH) {
    errors.username = `El usuario debe tener entre ${USERNAME_MIN_LENGTH} y ${USERNAME_MAX_LENGTH} caracteres.`;
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username = "El usuario solo admite letras, números, puntos, guiones y guiones bajos.";
  }

  if (password.length === 0) {
    errors.password = "La contraseña es obligatoria.";
  } else if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    errors.password = `La contraseña debe tener entre ${PASSWORD_MIN_LENGTH} y ${PASSWORD_MAX_LENGTH} caracteres.`;
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  let session: Awaited<ReturnType<typeof loginRequest>>;

  try {
    session = await loginRequest(username, password);
  } catch (error) {
    const apiError = handleActionError(error);

    if (apiError?.status === 401) {
      return { message: "Usuario o contraseña incorrectos." };
    }

    if (apiError?.status === 403 && apiError.message) {
      return { message: apiError.message };
    }

    return { message: "No se pudo iniciar sesión. Intentá de nuevo en unos minutos." };
  }

  await setSession(session.token, session.expiresIn);
  redirect(getRoleHomePath(session.user.role));
}
