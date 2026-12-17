import { parseJsonObject, throwValidationError } from "../../lib/validation.js";
import { slugifyGlossaryTerm } from "../glossary/glossary.slug.js";

const NAME_MAX_LENGTH = 50;

export function parseGlossaryCategoryName(body: unknown): string {
  const record = parseJsonObject(body);
  const raw = record.name;
  const name = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ") : "";

  if (name.length === 0) {
    throwValidationError("Datos de la categoría inválidos.", {
      name: "El nombre es obligatorio.",
    });
  }

  if (name.length > NAME_MAX_LENGTH) {
    throwValidationError("Datos de la categoría inválidos.", {
      name: `El nombre puede tener hasta ${NAME_MAX_LENGTH} caracteres.`,
    });
  }

  if (slugifyGlossaryTerm(name).length === 0) {
    throwValidationError("Datos de la categoría inválidos.", {
      name: "El nombre debe contener al menos una letra o un número.",
    });
  }

  return name;
}
