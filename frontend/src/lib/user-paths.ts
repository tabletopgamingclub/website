export const USER_PANEL_ENTRY_PATH = "/u";

export function getUserPanelPath(username: string): string {
  return `${USER_PANEL_ENTRY_PATH}/${encodeURIComponent(username)}`;
}

export function getUserActivitiesPath(username: string): string {
  return `${getUserPanelPath(username)}/activities`;
}
