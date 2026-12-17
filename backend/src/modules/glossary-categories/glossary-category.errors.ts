export class DuplicateGlossaryCategoryError extends Error {
  constructor(readonly categoryName: string) {
    super(`Ya existe una categoría llamada "${categoryName}".`);

    this.name = "DuplicateGlossaryCategoryError";
  }
}
