export class PenaltyApplicantNotFoundError extends Error {
  constructor() {
    super("El usuario que aplica la sanción no existe.");

    this.name = "PenaltyApplicantNotFoundError";
  }
}

export class PenaltyUserNotFoundError extends Error {
  constructor() {
    super("El usuario sancionado no existe.");

    this.name = "PenaltyUserNotFoundError";
  }
}
