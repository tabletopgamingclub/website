export class DuplicateUsernameError extends Error {
  constructor(readonly username: string) {
    super(`El nombre de usuario "${username}" ya está en uso.`);

    this.name = "DuplicateUsernameError";
  }
}
