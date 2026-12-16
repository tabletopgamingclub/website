import type { CreatePenaltyData, Penalty } from "./penalty.js";

export interface PenaltyRepository {
  findActiveByUserId(userId: string, now: Date): Promise<Penalty | null>;
  findActiveByIdAndUserId(id: string, userId: string): Promise<Penalty | null>;
  create(data: CreatePenaltyData): Promise<Penalty>;
  revoke(id: string, revokedAt: Date): Promise<Penalty>;
}
