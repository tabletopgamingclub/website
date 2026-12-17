export const STUDIO_PATH = "/studio";

export function getStudioActivitiesPath(): string {
  return `${STUDIO_PATH}/activities`;
}

export function getStudioProfilePath(): string {
  return `${STUDIO_PATH}/profile`;
}

export function getStudioEventPath(eventId: string): string {
  return `${STUDIO_PATH}/events/${encodeURIComponent(eventId)}`;
}
