
import { apiRequest } from "./api";

import type { Dispute } from "../types/dispute";
import type { Ride, Payment } from "../types/ride";

import type {
  RefundRecommendation,
  RefundRecord,
  RefundDecision,
} from "../types/refund";


export type CreateDisputeRequest = Omit<
  Dispute,
  "id" | "status" | "createdAt"
>;


export interface InvestigationResponse {
  ride: Ride;
  transactions: Payment[];
  totalPaid: number;
  fareDifference: number;
  excessPayment: number;
  possibleDuplicatePayment: boolean;
  driverCancellation: boolean;
  successfulPaymentCount: number;
}


export interface AIAnalysisResponse {
  disputeId: string;
  summary: string;
  sentiment: string;
  urgency: string;
  rootCause: string;
  recommendedAction: string;
  customerResponse: string;
  riskFlags: string[];
  refundRecommendation: RefundRecommendation;
  analysisMode: "LLM" | "Rule-Based";
  model: string;
  generatedAt: string;
}


export interface AuditRecord {
  id: string;
  action: string;
  entityId: string;
  description: string;
  performedBy: string;
  createdAt: string;
}


// SYSTEM HEALTH RESPONSE

export interface SystemHealthResponse {

  status: "healthy" | "degraded";

  application: string;

  version: string;

  environment: string;

  services: {

    backend: string;

    database: string;

    cache: string;

    ai: string;

  };

  configuration: {

    backendFramework: string;

    databaseEngine: string;

    cacheEngine: string;

    aiProvider: string;

    aiModel: string;

    fallbackEnabled: boolean;

    refundMode: string;

    humanApprovalRequired: boolean;

    duplicateRefundProtection: boolean;

    authenticationEnabled: boolean;

  };

  checkedAt: string;

}


export const backendService = {

  // DISPUTES

  getDisputes: () =>
    apiRequest<Dispute[]>("/disputes"),

  getDispute: (id: string) =>
    apiRequest<Dispute>(`/disputes/${id}`),

  createDispute: (data: CreateDisputeRequest) =>
    apiRequest<Dispute>("/disputes", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateDispute: (
    id: string,
    data: Partial<Pick<Dispute, "status" | "priority">>
  ) =>
    apiRequest<Dispute>(`/disputes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteDispute: (id: string) =>
    apiRequest<void>(`/disputes/${id}`, {
      method: "DELETE",
    }),


  // RIDES AND PAYMENTS

  getRides: () =>
    apiRequest<Ride[]>("/rides"),

  getRide: (id: string) =>
    apiRequest<Ride>(`/rides/${id}`),

  getPayments: () =>
    apiRequest<Payment[]>("/payments"),

  getRidePayments: (id: string) =>
    apiRequest<Payment[]>(`/payments/ride/${id}`),

  investigateRide: (id: string) =>
    apiRequest<InvestigationResponse>(
      `/rides/${id}/investigation`
    ),


  // REFUNDS

  getRefunds: () =>
    apiRequest<RefundRecord[]>("/refunds"),

  getRefund: (disputeId: string) =>
    apiRequest<RefundRecord>(
      `/refunds/dispute/${disputeId}`
    ),

  getRefundRecommendation: (disputeId: string) =>
    apiRequest<RefundRecommendation>(
      `/refunds/recommendation/${disputeId}`
    ),

  saveRefundDecision: (
    disputeId: string,
    decision: Exclude<RefundDecision, "Pending">,
    verified = false
  ) =>
    apiRequest<RefundRecord>(
      `/refunds/${disputeId}/decision`,
      {
        method: "POST",
        body: JSON.stringify({
          decision,
          verified,
        }),
      }
    ),


  // AI ANALYSIS

  analyzeDispute: (disputeId: string) =>
    apiRequest<AIAnalysisResponse>(
      `/ai/analyze/${disputeId}`,
      {
        method: "POST",
      }
    ),


  // AUDIT LOGS

  getAuditLogs: () =>
    apiRequest<AuditRecord[]>("/audit"),

  getEntityAuditLogs: (entityId: string) =>
    apiRequest<AuditRecord[]>(
      `/audit/${entityId}`
    ),


  // SYSTEM HEALTH CHECK

  checkHealth: () =>
    apiRequest<SystemHealthResponse>("/health"),

};
