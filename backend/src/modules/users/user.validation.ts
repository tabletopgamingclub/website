const NAME_MAX_LENGTH = 80;
const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 32;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

export function validateUsername(username: string): string | undefined {
  if (username.length === 0) {
    return "El usuario es obligatorio.";
  }

  if (username.length < USERNAME_MIN_LENGTH || username.length > USERNAME_MAX_LENGTH) {
    return `El usuario debe tener entre ${USERNAME_MIN_LENGTH} y ${USERNAME_MAX_LENGTH} caracteres.`;
  }

  if (!USERNAME_PATTERN.test(username)) {
    return "El usuario solo admite letras, números, puntos, guiones y guiones bajos.";
  }

  return undefined;
}

export function validateName(name: string): string | undefined {
  if (name.length === 0) {
    return "El nombre es obligatorio.";
  }

  if (name.length > NAME_MAX_LENGTH) {
    return `El nombre puede tener hasta ${NAME_MAX_LENGTH} caracteres.`;
  }

  return undefined;
}
