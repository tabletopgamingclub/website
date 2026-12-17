export interface OnlineUser {
  id: string;
  name: string;
  username: string;
}

export interface PresenceSnapshot {
  count: number;
  users: OnlineUser[];
}
