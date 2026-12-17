"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { handleActionError, pickFieldErrors, SESSION_REDIRECTS } from "@/lib/action-errors";
import { readField } from "@/lib/form-data";
import { requireSession } from "@/features/auth/guards";
import { loginRequest, registerRequest, updateProfileRequest } from "@/features/auth/api";
import { getRoleHomePath } from "@/lib/roles";
import { clearSession, setSession } from "@/features/auth/session";
import { getStudioProfilePath, STUDIO_PATH } from "@/lib/user-paths";

export interface LoginFormState {
  errors?: {
    username?: string;
    password?: string;
  };
  message?: string;
}

export interface RegisterFormState {
  values?: {
    username: string;
    name: string;
  };
  errors?: {
    username?: string;
    name?: string;
    password?: string;
    passwordConfirmation?: string;
  };
  message?: string;
  success?: boolean;
}

export interface ProfileFormState {
  errors?: {
    name?: string;
    username?: string;
  };
  message?: string;
  success?: boolean;
  values?: {
    name: string;
    username: string;
  };
}

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 32;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;
const REGISTER_FIELDS = ["username", "name", "password", "passwordConfirmation"] as const;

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

    if (apiError?.status === 429) {
      return {
        message:
          apiError.message ??
          "Demasiados intentos de inicio de sesión. Probá de nuevo en unos minutos.",
      };
    }

    return { message: "No se pudo iniciar sesión. Intentá de nuevo en unos minutos." };
  }

  await setSession(session.token, session.expiresIn);
  redirect(getRoleHomePath(session.user.role));
}

export async function registerAction(
  _previousState: RegisterFormState,
  formData: FormData,
): Promise<RegisterFormState> {
  const username = readField(formData, "username").trim();
  const name = readField(formData, "name").trim();
  const password = readField(formData, "password");
  const passwordConfirmation = readField(formData, "passwordConfirmation");
  const values = { username, name };

  try {
    await registerRequest({ username, name, password, passwordConfirmation });
  } catch (error) {
    const apiError = handleActionError(error);
    const errors = pickFieldErrors(apiError, REGISTER_FIELDS);

    if (errors) {
      return { values, errors };
    }

    if (apiError?.status === 409) {
      return {
        values,
        errors: { username: apiError.message ?? "Ese nombre de usuario ya está en uso." },
      };
    }

    return {
      values,
      message: "No se pudo enviar la solicitud. Intentá de nuevo en unos minutos.",
    };
  }

  return { success: true };
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}

export async function updateProfileAction(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const { token } = await requireSession();

  const values = {
    name: readField(formData, "name").trim(),
    username: readField(formData, "username").trim(),
  };

  try {
    await updateProfileRequest(token, values);
  } catch (error) {
    const apiError = handleActionError(error, SESSION_REDIRECTS);
    const errors = pickFieldErrors(apiError, ["name", "username"]);

    if (errors) {
      return { values, errors };
    }

    if (apiError?.status === 409) {
      return {
        values,
        errors: { username: apiError.message ?? "Ese nombre de usuario ya está en uso." },
      };
    }

    return {
      values,
      message: "No se pudo guardar el perfil. Intentá de nuevo en unos minutos.",
    };
  }

  revalidatePath(STUDIO_PATH);
  revalidatePath(getStudioProfilePath());

  return { values, success: true };
}
