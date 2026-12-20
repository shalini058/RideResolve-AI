
import type { Dispute } from "../types/dispute";

import type {
  RefundRecommendation,
  RefundRecord,
  RefundDecision,
} from "../types/refund";

import type { AuditAction } from "../types/audit";

import { investigateRide } from "./rideService";
import { addAuditLog } from "./auditService";

const STORAGE_KEY = "rideresolve_refunds";

// ==========================================
// REFUND RECOMMENDATION ENGINE
// ==========================================

export function calculateRefund(
  dispute: Dispute
): RefundRecommendation {

  const investigation = investigateRide(dispute.rideId);

  // Validate ride record

  if (!investigation) {
    return {
      eligible: false,
      amount: 0,
      reason: "Ride record not found.",
      recommendation: "Verify the ride manually.",
      requiresManualReview: true,
    };
  }

  const {
    ride,
    totalPaid,
    fareDifference,
    excessPayment,
    possibleDuplicatePayment,
  } = investigation;

  // Verify customer and ride association

  if (
    ride.customerName.trim().toLowerCase() !==
    dispute.customerName.trim().toLowerCase()
  ) {
    return {
      eligible: false,
      amount: 0,
      reason: "Customer and ride records do not match.",
      recommendation: "Verify customer ownership.",
      requiresManualReview: true,
    };
  }

  // Validate disputed amount

  if (
    !Number.isFinite(dispute.amount) ||
    dispute.amount < 0
  ) {
    return {
      eligible: false,
      amount: 0,
      reason: "Invalid disputed amount.",
      recommendation: "Verify the disputed amount manually.",
      requiresManualReview: true,
    };
  }

  // ==========================================
  // RULE 1: DUPLICATE PAYMENT
  // ==========================================

  if (
    dispute.category === "Payment Failure" &&
    possibleDuplicatePayment
  ) {

    const amount = Math.min(
      excessPayment,
      dispute.amount,
      totalPaid
    );

    return {
      eligible: amount > 0,
      amount,
      reason: "Possible duplicate payment detected.",
      recommendation:
        "Verify both transactions and refund the excess payment.",
      requiresManualReview: false,
    };
  }

  // ==========================================
  // RULE 2: DRIVER CANCELLATION
  // ==========================================

  if (
    dispute.category === "Cancellation" &&
    ride.status === "Cancelled" &&
    ride.cancelledBy === "Driver" &&
    totalPaid > 0
  ) {

    const amount = Math.min(
      totalPaid,
      dispute.amount
    );

    return {
      eligible: amount > 0,
      amount,
      reason:
        "The driver cancelled the ride, but the customer was charged.",
      recommendation:
        "Verify the cancellation policy before approving the refund.",
      requiresManualReview: false,
    };
  }

  // ==========================================
  // RULE 3: INCORRECT FARE
  // ==========================================

  if (
    dispute.category === "Incorrect Fare" &&
    ride.status === "Completed" &&
    fareDifference > 0
  ) {

    const amount = Math.min(
      fareDifference,
      dispute.amount,
      totalPaid
    );

    return {
      eligible: amount > 0,
      amount,
      reason: "Actual fare exceeds estimated fare.",
      recommendation:
        "Review tolls, route changes and additional charges before approval.",
      requiresManualReview: true,
    };
  }

  // ==========================================
  // RULE 4: DRIVER BEHAVIOR
  // ==========================================

  if (dispute.category === "Driver Behavior") {
    return {
      eligible: false,
      amount: 0,
      reason:
        "Driver behavior complaints require human investigation.",
      recommendation:
        "Escalate to the appropriate support or safety team.",
      requiresManualReview: true,
    };
  }

  // ==========================================
  // DEFAULT RULE
  // ==========================================

  return {
    eligible: false,
    amount: 0,
    reason: "No automatic refund rule matched.",
    recommendation:
      "Investigate the complaint manually.",
    requiresManualReview: true,
  };
}

// ==========================================
// GET ALL REFUNDS
// ==========================================

export function getRefunds(): RefundRecord[] {

  const stored = localStorage.getItem(STORAGE_KEY);

  return stored ? JSON.parse(stored) : [];
}

// ==========================================
// GET REFUND BY DISPUTE ID
// ==========================================

export function getRefundByDisputeId(
  disputeId: string
) {

  return getRefunds().find(
    (refund) => refund.disputeId === disputeId
  );
}

// ==========================================
// SAVE REFUND DECISION
// ==========================================

export function saveRefundDecision(
  dispute: Dispute,
  decision: RefundDecision
): RefundRecord {

  const refunds = getRefunds();

  const existing = refunds.find(
    (refund) => refund.disputeId === dispute.id
  );

  // Prevent repeated decisions for the same dispute

  if (existing) {
    throw new Error(
      "A refund decision already exists for this dispute."
    );
  }

  // Calculate refund recommendation

  const recommendation = calculateRefund(dispute);

  // Validate refund eligibility

  if (
    decision === "Approved" &&
    (
      !recommendation.eligible ||
      recommendation.amount <= 0
    )
  ) {
    throw new Error(
      "This dispute is not eligible for a refund."
    );
  }

  // Prevent multiple approved refunds for the same ride

  if (
    decision === "Approved" &&
    refunds.some(
      (refund) =>
        refund.rideId === dispute.rideId &&
        refund.decision === "Approved"
    )
  ) {
    throw new Error(
      "An approved refund already exists for this ride."
    );
  }

  // Create refund record

  const record: RefundRecord = {

    id: `REF-${crypto.randomUUID()
      .slice(0, 8)
      .toUpperCase()}`,

    disputeId: dispute.id,

    rideId: dispute.rideId,

    amount:
      decision === "Approved"
        ? recommendation.amount
        : 0,

    reason: recommendation.reason,

    decision,

    createdAt: new Date().toISOString(),

  };

  // Save refund record to localStorage

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([record, ...refunds])
  );

  // ==========================================
  // AUDIT LOG INTEGRATION
  // ==========================================

  const actionMap: Partial<
    Record<RefundDecision, AuditAction>
  > = {

    Approved: "REFUND_APPROVED",

    Rejected: "REFUND_REJECTED",

    "Manual Review": "MANUAL_REVIEW",

  };

  const action = actionMap[decision];

  if (action) {

    addAuditLog(
      action,
      dispute.id,
      `Refund decision: ${decision}. Refund ID: ${record.id}. Approved amount: ₹${record.amount}`
    );

  }

  return record;
}
