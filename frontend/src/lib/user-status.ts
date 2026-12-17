export type UserStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ApprovalStatus = Exclude<UserStatus, "PENDING">;

export function isApprovalStatus(value: unknown): value is ApprovalStatus {
  return value === "APPROVED" || value === "REJECTED";
}
