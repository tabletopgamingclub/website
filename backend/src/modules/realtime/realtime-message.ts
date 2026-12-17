export type RealtimeAudience = "everyone" | "members" | "admins";

export interface RealtimeMessage {
  type: string;
  [key: string]: unknown;
}
