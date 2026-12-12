export interface Penalty {
  id: string;
  userId: string;
  appliedById: string;
  reason: string;
  startsAt: Date;
  endsAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface CreatePenaltyData {
  userId: string;
  appliedById: string;
  reason: string;
  startsAt: Date;
  endsAt: Date;
}
