import { z } from "zod";

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 32;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

const USERNAME_LENGTH_ERROR = `El usuario debe tener entre ${USERNAME_MIN_LENGTH} y ${USERNAME_MAX_LENGTH} caracteres.`;
const PASSWORD_LENGTH_ERROR = `La contraseña debe tener entre ${PASSWORD_MIN_LENGTH} y ${PASSWORD_MAX_LENGTH} caracteres.`;

export const usernameSchema = z
  .string({ error: "El usuario es obligatorio." })
  .trim()
  .min(1, { error: "El usuario es obligatorio." })
  .min(USERNAME_MIN_LENGTH, { error: USERNAME_LENGTH_ERROR })
  .max(USERNAME_MAX_LENGTH, { error: USERNAME_LENGTH_ERROR })
  .regex(USERNAME_PATTERN, {
    error: "El usuario solo admite letras, números, puntos, guiones y guiones bajos.",
  })
  .meta({ description: "Nombre de usuario", example: "Admin" });

export const passwordSchema = z
  .string({ error: "La contraseña es obligatoria." })
  .min(1, { error: "La contraseña es obligatoria." })
  .min(PASSWORD_MIN_LENGTH, { error: PASSWORD_LENGTH_ERROR })
  .max(PASSWORD_MAX_LENGTH, { error: PASSWORD_LENGTH_ERROR })
  .meta({ description: "Contraseña del usuario", example: "admin123" });

export const loginBodySchema = z
  .object({
    username: usernameSchema,
    password: passwordSchema,
  })
  .meta({ id: "LoginBody", description: "Credenciales de acceso" });
