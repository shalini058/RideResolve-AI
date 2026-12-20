
export type AuditAction =
  | "DISPUTE_CREATED"
  | "STATUS_UPDATED"
  | "ANALYSIS_GENERATED"
  | "REFUND_APPROVED"
  | "REFUND_REJECTED"
  | "MANUAL_REVIEW";

export interface AuditLog {
  id: string;
  action: AuditAction;
  entityId: string;
  description: string;
  performedBy: string;
  timestamp: string;
}
