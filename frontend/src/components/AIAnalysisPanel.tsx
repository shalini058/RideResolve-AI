import { useState } from "react";

import {
  Sparkles,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

import { backendService } from "../services/backendService";
import type { AIAnalysisResponse } from "../services/backendService";

import { useApi } from "../hooks/useApi";

import type { Dispute } from "../types/dispute";

import type {
  RefundRecord,
  RefundDecision,
} from "../types/refund";

import { useCallback } from "react";

interface Props {
  dispute: Dispute;
}

export default function AIAnalysisPanel({ dispute }: Props) {
  const [analysis, setAnalysis] =
    useState<AIAnalysisResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");

  const [savedDecision, setSavedDecision] =
    useState<RefundRecord | null>(null);

  const fetchRefunds = useCallback(
    () => backendService.getRefunds(),
    []
  );

  const refunds = useApi(fetchRefunds);

  const existingDecision =
    savedDecision ??
    refunds.data?.find(
      (r) => r.disputeId === dispute.id
    ) ??
    null;

  const finalDecision =
    existingDecision !== null &&
    existingDecision.decision !== "Manual Review";

  async function handleAnalysis() {
    setLoading(true);
    setError("");
    setVerified(false);
    setAnalysis(null);

    try {
      const result =
        await backendService.analyzeDispute(dispute.id);

      setAnalysis(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI analysis failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDecision(
    decision: Exclude<RefundDecision, "Pending">
  ) {
    setSaving(true);
    setError("");

    try {
      const result =
        await backendService.saveRefundDecision(
          dispute.id,
          decision,
          verified
        );

      setSavedDecision(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save refund decision."
      );
    } finally {
      setSaving(false);
    }
  }

  const refund = analysis?.refundRecommendation;

  const approvalDisabled =
    saving ||
    loading ||
    refunds.loading ||
    Boolean(refunds.error) ||
    finalDecision ||
    !refund?.eligible ||
    refund.amount <= 0 ||
    (refund.requiresManualReview && !verified);

  return (
    <div className="space-y-5 rounded-xl border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Sparkles className="text-purple-600" />
            AI Dispute Analysis
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Intelligent investigation and refund recommendation
          </p>
        </div>

        <button
          onClick={handleAnalysis}
          disabled={loading || saving}
          className="rounded-lg bg-purple-600 px-4 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Generate AI Analysis"}
        </button>
      </div>

      {(error || refunds.error) && (
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          {error || refunds.error}
        </div>
      )}

      {existingDecision && (
        <div className="rounded-lg bg-blue-50 p-4">
          <h3 className="flex items-center gap-2 font-semibold">
            <CheckCircle size={20} />
            Saved Refund Decision
          </h3>

          <p className="mt-2">
            Decision: {existingDecision.decision}
          </p>

          <p>Amount: ₹{existingDecision.amount}</p>

          <p className="text-sm text-gray-500">
            {existingDecision.id}
          </p>
        </div>
      )}

      {analysis && refund && (
        <>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-purple-100 px-3 py-1 text-sm text-purple-700">
              {analysis.analysisMode}
            </span>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
              Sentiment: {analysis.sentiment}
            </span>

            <span className="rounded-full bg-orange-100 px-3 py-1 text-sm">
              Urgency: {analysis.urgency}
            </span>
          </div>

          {[
            ["Dispute Summary", analysis.summary],
            ["Root Cause", analysis.rootCause],
            ["Recommended Action", analysis.recommendedAction],
            ["Suggested Customer Response", analysis.customerResponse],
          ].map(([title, value]) => (
            <div key={title} className="rounded-lg bg-gray-50 p-4">
              <h3 className="font-semibold">{title}</h3>

              <p className="mt-2 text-sm text-gray-700">
                {value}
              </p>
            </div>
          ))}

          {analysis.riskFlags.length > 0 && (
            <div className="rounded-lg bg-orange-50 p-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <AlertTriangle size={18} />
                Risk Flags
              </h3>

              {analysis.riskFlags.map((flag, index) => (
                <p key={index} className="mt-2 text-sm">
                  • {flag}
                </p>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-green-200 bg-green-50 p-5">
            <p className="text-sm text-green-700">
              Recommended Refund
            </p>

            <h2 className="mt-2 text-4xl font-bold text-green-700">
              ₹{refund.amount}
            </h2>

            <p className="mt-3">{refund.reason}</p>

            <p className="mt-2 text-sm text-gray-600">
              {refund.recommendation}
            </p>
          </div>

          {!finalDecision && (
            <>
              {refund.requiresManualReview && (
                <label className="flex items-center gap-3 rounded-lg border p-4">
                  <input
                    type="checkbox"
                    checked={verified}
                    onChange={(e) =>
                      setVerified(e.target.checked)
                    }
                  />

                  I have manually verified the ride and payment records.
                </label>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  disabled={approvalDisabled}
                  onClick={() =>
                    void handleDecision("Approved")
                  }
                  className="rounded-lg bg-green-600 px-5 py-3 text-white disabled:opacity-50"
                >
                  Approve Refund
                </button>

                <button
                  disabled={saving || loading || refunds.loading || Boolean(refunds.error)}
                  onClick={() =>
                    void handleDecision("Rejected")
                  }
                  className="rounded-lg bg-red-600 px-5 py-3 text-white disabled:opacity-50"
                >
                  Reject
                </button>

                <button
                  disabled={
                    saving ||
                    loading ||
                    refunds.loading ||
                    Boolean(refunds.error) ||
                    existingDecision?.decision === "Manual Review"
                  }
                  onClick={() =>
                    void handleDecision("Manual Review")
                  }
                  className="rounded-lg bg-orange-500 px-5 py-3 text-white disabled:opacity-50"
                >
                  Manual Review
                </button>
              </div>
            </>
          )}

          <p className="text-xs text-gray-500">
            Model: {analysis.model}. AI provides recommendations only.
            Refund decisions require human approval.
            No actual money is transferred.
          </p>
        </>
      )}
    </div>
  );
}