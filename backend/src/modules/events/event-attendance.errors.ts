export class AlreadyAttendingError extends Error {
  constructor() {
    super("El usuario ya está anotado al evento.");
    this.name = "AlreadyAttendingError";
  }
}

export class AttendanceEventNotFoundError extends Error {
  constructor() {
    super("El evento no existe.");
    this.name = "AttendanceEventNotFoundError";
  }
}
