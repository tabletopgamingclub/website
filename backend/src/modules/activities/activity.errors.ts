export class ActivityNotFoundError extends Error {
  constructor() {
    super("La actividad no existe.");

    this.name = "ActivityNotFoundError";
  }
}

export class LinkedEventNotFoundError extends Error {
  constructor() {
    super("El evento no existe.");

    this.name = "LinkedEventNotFoundError";
  }
}

export class ActivityAlreadyLinkedError extends Error {
  constructor() {
    super("La actividad ya está vinculada a ese evento.");

    this.name = "ActivityAlreadyLinkedError";
  }
}

export class ActivityNotLinkedError extends Error {
  constructor() {
    super("La actividad no está vinculada a ese evento.");

    this.name = "ActivityNotLinkedError";
  }
}
