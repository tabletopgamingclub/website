import { z } from "zod";

import { usernameSchema } from "../auth/auth.schemas.js";

const NAME_MAX_LENGTH = 80;
const NAME_LENGTH_ERROR = `El nombre puede tener hasta ${NAME_MAX_LENGTH} caracteres.`;

export const nameSchema = z
  .string({ error: "El nombre es obligatorio." })
  .trim()
  .min(1, { error: "El nombre es obligatorio." })
  .max(NAME_MAX_LENGTH, { error: NAME_LENGTH_ERROR })
  .meta({ description: "Nombre visible del usuario", example: "Administrador" });

export const updateProfileBodySchema = z
  .object({
    name: nameSchema,
    username: usernameSchema,
  })
  .meta({ id: "UpdateProfileBody", description: "Datos del perfil a actualizar" });
