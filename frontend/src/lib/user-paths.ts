export const USER_PANEL_ENTRY_PATH = "/studio";

export function getUserPanelPath(): string {
  return USER_PANEL_ENTRY_PATH;
}

export function getUserActivitiesPath(): string {
  return `${USER_PANEL_ENTRY_PATH}/activities`;
}

export function getUserProfilePath(): string {
  return `${USER_PANEL_ENTRY_PATH}/perfil`;
}

export function getStudioEventPath(eventId: string): string {
  return `${USER_PANEL_ENTRY_PATH}/events/${encodeURIComponent(eventId)}`;
}
