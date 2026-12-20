
export type RefundDecision =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Manual Review";

export interface RefundRecommendation {
  eligible: boolean;
  amount: number;
  reason: string;
  recommendation: string;
  requiresManualReview: boolean;
}

export interface RefundRecord {
  id: string;
  disputeId: string;
  rideId: string;
  amount: number;
  reason: string;
  decision: RefundDecision;
  createdAt: string;
}
