import { AppError } from "../../errors/app-error.js";

const NAME_MAX_LENGTH = 50;

export function parseGlossaryCategoryName(body: unknown): string {
  const raw =
    typeof body === "object" && body !== null && !Array.isArray(body) && "name" in body
      ? body.name
      : undefined;
  const name = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ") : "";

  if (name.length === 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos de la categoría inválidos.", {
      name: "El nombre es obligatorio.",
    });
  }

  if (name.length > NAME_MAX_LENGTH) {
    throw new AppError(400, "VALIDATION_ERROR", "Datos de la categoría inválidos.", {
      name: `El nombre puede tener hasta ${NAME_MAX_LENGTH} caracteres.`,
    });
  }

  return name;
}
