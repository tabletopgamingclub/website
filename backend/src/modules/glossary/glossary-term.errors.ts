export class DuplicateGlossaryTermError extends Error {
  constructor(readonly term: string) {
    super(`Ya existe un término con el nombre "${term}".`);

    this.name = "DuplicateGlossaryTermError";
  }
}

export class DuplicateGlossarySlugError extends Error {
  constructor(readonly slug: string) {
    super(`Ya existe un término con el identificador "${slug}".`);

    this.name = "DuplicateGlossarySlugError";
  }
}

export class GlossaryCategoryNotFoundError extends Error {
  constructor(readonly categoryId: string) {
    super(`No existe la categoría con identificador "${categoryId}".`);

    this.name = "GlossaryCategoryNotFoundError";
  }
}

export class GlossaryTermNotFoundError extends Error {
  constructor(readonly id: string) {
    super(`No existe el término con identificador "${id}".`);

    this.name = "GlossaryTermNotFoundError";
  }
}
