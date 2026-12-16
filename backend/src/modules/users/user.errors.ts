export class DuplicateUsernameError extends Error {
  constructor(readonly username: string) {
    super(`El nombre de usuario "${username}" ya está en uso.`);

    this.name = "DuplicateUsernameError";
  }
}

export class UserNotFoundError extends Error {
  constructor(readonly userId: string) {
    super(`No existe un usuario con id "${userId}".`);

    this.name = "UserNotFoundError";
  }
}

export class LastAdminError extends Error {
  constructor() {
    super("No se puede quitar el rol al último administrador.");

    this.name = "LastAdminError";
  }
}

export class RoleChangeConflictError extends Error {
  constructor() {
    super("Otro cambio de rol se aplicó al mismo tiempo.");

    this.name = "RoleChangeConflictError";
  }
}
