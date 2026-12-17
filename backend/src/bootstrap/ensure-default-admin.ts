import { env } from "../config/env.js";
import { logger } from "../lib/logger.js";
import { hashPassword } from "../lib/password/index.js";
import { ROLES } from "../lib/roles.js";
import { USER_STATUSES } from "../lib/user-status.js";
import { validatePassword } from "../modules/auth/auth.validation.js";
import { validateUsername } from "../modules/users/user.validation.js";
import { DuplicateUsernameError } from "../modules/users/user.errors.js";
import type { UserRepository } from "../modules/users/user.repository.js";

interface DefaultAdminConfig {
  username: string;
  name: string;
  password: string;
}

export function createEnsureDefaultAdmin(users: UserRepository) {
  return async function ensureDefaultAdmin(): Promise<void> {
    if (await users.existsAdmin()) {
      logger.debug("Ya existe un administrador; no se crea el inicial.");
      return;
    }

    const { username, name, password } = parseDefaultAdminConfig(env.defaultAdmin);

    const existingUser = await users.findByUsername(username);

    if (existingUser) {
      throw new Error(
        `No se pudo crear el administrador inicial: el usuario "${username}" ya existe con rol ${existingUser.role}. Elegí otro valor para DEFAULT_ADMIN_USERNAME.`,
      );
    }

    const passwordHash = await hashPassword(password);

    try {
      await users.create({
        username,
        name,
        passwordHash,
        role: ROLES.admin,
        status: USER_STATUSES.approved,
      });
    } catch (error) {
      if (error instanceof DuplicateUsernameError) {
        if (await users.existsAdmin()) {
          logger.debug("Otra instancia creó el administrador inicial.");
          return;
        }

        throw new Error(
          `No se pudo crear el administrador inicial: el usuario "${username}" ya existe. Elegí otro valor para DEFAULT_ADMIN_USERNAME.`,
          { cause: error },
        );
      }

      throw new Error("No se pudo crear el administrador inicial.", { cause: error });
    }

    logger.info({ username }, "Se creó el administrador inicial.");
  };
}

function parseDefaultAdminConfig({
  username = "",
  name = "",
  password = "",
}: typeof env.defaultAdmin): DefaultAdminConfig {
  const fieldErrors: Record<string, string> = {};
  const usernameError = validateUsername(username);
  const passwordError = validatePassword(password);

  if (usernameError) {
    fieldErrors.DEFAULT_ADMIN_USERNAME = usernameError;
  }

  if (name.length === 0) {
    fieldErrors.DEFAULT_ADMIN_NAME = "El nombre es obligatorio.";
  }

  if (passwordError) {
    fieldErrors.DEFAULT_ADMIN_PASSWORD = passwordError;
  }

  if (Object.keys(fieldErrors).length > 0) {
    const details = Object.entries(fieldErrors)
      .map(([variable, message]) => `${variable}: ${message}`)
      .join(" ");

    throw new Error(
      `No existe ningún administrador y las variables del administrador inicial son inválidas. ${details} Corregilas en backend/.env.`,
    );
  }

  return { username, name, password };
}
