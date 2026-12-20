
import { useState } from "react";

import {
  Sparkles,
  AlertTriangle,
  CheckCircle,
  LoaderCircle,
} from "lucide-react";

import type { Dispute } from "../../types/dispute";

import type {
  RefundRecommendation,
  RefundRecord,
  RefundDecision,
} from "../../types/refund";

import {
  calculateRefund,
  getRefundByDisputeId,
  saveRefundDecision,
} from "../../services/refundService";

// Audit Log Integration

import { addAuditLog } from "../../services/auditService";

interface Props {
  dispute: Dispute;
}

export default function AIAnalysisPanel({ dispute }: Props) {

  const [analysis, setAnalysis] =
    useState<RefundRecommendation | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [verified, setVerified] = useState(false);

  const [decision, setDecision] =
    useState<RefundRecord | undefined>(
      () => getRefundByDisputeId(dispute.id)
    );

  // ==========================================
  // GENERATE AI ANALYSIS
  // ==========================================

  async function handleAnalysis() {

    setLoading(true);
    setError("");
    setVerified(false);

    try {

      // Temporary simulation.
      // Replace with FastAPI request in backend phase.

      await new Promise((resolve) =>
        setTimeout(resolve, 800)
      );

      const result = calculateRefund(dispute);

      setAnalysis(result);

      // ==========================================
      // AUDIT LOG INTEGRATION
      // ==========================================

      addAuditLog(
        "ANALYSIS_GENERATED",
        dispute.id,
        `Rule-based analysis generated. Potential refund: ₹${result.amount}`
      );

    } catch {

      setError("Unable to generate analysis.");

    } finally {

      setLoading(false);

    }
  }

  // ==========================================
  // HANDLE REFUND DECISION
  // ==========================================

  function handleDecision(value: RefundDecision) {

    try {

      const result = saveRefundDecision(dispute, value);

      setDecision(result);
      setError("");

      // Refund audit logging is already handled
      // inside refundService.ts.

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save refund decision."
      );

    }
  }

  return (
    <section className="space-y-6 rounded-xl border border-purple-200 bg-white p-6">

      {/* Header */}

      <div className="flex items-center gap-3">

        <div className="rounded-lg bg-purple-100 p-3 text-purple-700">
          <Sparkles size={24} />
        </div>

        <div>

          <h2 className="text-xl font-semibold">
            AI Investigation
          </h2>

          <p className="text-sm text-gray-500">
            Intelligent complaint and refund analysis
          </p>

        </div>

      </div>

      {/* Demo Mode Information */}

      <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-500">

        Demo mode: analysis is currently generated using
        business rules. LLM integration is pending.

      </div>

      {/* Generate Analysis */}

      <button
        disabled={loading}
        onClick={handleAnalysis}
        className="flex items-center gap-2 rounded-lg bg-black px-5 py-3 text-sm text-white disabled:opacity-50"
      >

        {loading ? (

          <LoaderCircle
            size={18}
            className="animate-spin"
          />

        ) : (

          <Sparkles size={18} />

        )}

        {loading
          ? "Analyzing Dispute..."
          : "Generate AI Analysis"}

      </button>

      {/* Analysis Results */}

      {analysis && (

        <div className="space-y-5">

          <div className="grid gap-4 md:grid-cols-2">

            {/* Complaint Category */}

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">

              <p className="text-sm text-gray-500">
                Complaint Category
              </p>

              <h3 className="mt-2 text-lg font-semibold">
                {dispute.category}
              </h3>

            </div>

            {/* Potential Refund */}

            <div className="rounded-xl border border-green-200 bg-green-50 p-5">

              <p className="text-sm text-green-700">
                Potential Refund
              </p>

              <h3 className="mt-2 text-3xl font-bold text-green-700">
                ₹{analysis.amount.toLocaleString("en-IN")}
              </h3>

            </div>

          </div>

          {/* Investigation Findings */}

          <div className="rounded-lg border border-gray-200 p-5">

            <h3 className="mb-3 font-semibold">
              Investigation Findings
            </h3>

            <p className="text-sm text-gray-700">
              {analysis.reason}
            </p>

          </div>

          {/* Recommendation */}

          <div className="rounded-lg border border-purple-100 bg-purple-50 p-5">

            <h3 className="mb-3 flex items-center gap-2 font-semibold text-purple-700">

              <Sparkles size={18} />

              Resolution Recommendation

            </h3>

            <p className="text-sm leading-relaxed text-purple-700">
              {analysis.recommendation}
            </p>

          </div>

          {/* Manual Verification */}

          {analysis.requiresManualReview && (

            <div className="rounded-lg bg-yellow-50 p-4 text-yellow-700">

              <div className="flex items-center gap-2">

                <AlertTriangle size={20} />

                <p className="text-sm font-medium">
                  Manual verification required.
                </p>

              </div>

              {analysis.eligible && !decision && (

                <label className="mt-3 flex items-center gap-2 text-sm">

                  <input
                    type="checkbox"
                    checked={verified}
                    onChange={(e) =>
                      setVerified(e.target.checked)
                    }
                  />

                  I have verified the fare and additional charges.

                </label>

              )}

            </div>

          )}

          {/* Approval Actions */}

          {!decision && (

            <div className="flex flex-wrap gap-3">

              {/* Approve Refund */}

              <button
                disabled={
                  !analysis.eligible ||
                  analysis.amount <= 0 ||
                  (analysis.requiresManualReview && !verified)
                }
                onClick={() => handleDecision("Approved")}
                className="rounded-lg bg-green-600 px-5 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
              >

                Approve Refund

              </button>

              {/* Reject Refund */}

              <button
                onClick={() => handleDecision("Rejected")}
                className="rounded-lg border border-red-200 px-5 py-3 text-sm text-red-600 hover:bg-red-50"
              >

                Reject Refund

              </button>

              {/* Manual Review */}

              <button
                onClick={() => handleDecision("Manual Review")}
                className="rounded-lg border px-5 py-3 text-sm hover:bg-gray-100"
              >

                Manual Review

              </button>

            </div>

          )}

        </div>

      )}

      {/* Saved Decision */}

      {decision && (

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">

          <h3 className="flex items-center gap-2 font-semibold">

            <CheckCircle size={20} />

            Refund Decision Recorded

          </h3>

          <div className="mt-4 grid grid-cols-2 gap-4">

            <div>

              <p className="text-xs text-gray-500">
                Refund ID
              </p>

              <p className="mt-1 font-medium">
                {decision.id}
              </p>

            </div>

            <div>

              <p className="text-xs text-gray-500">
                Decision
              </p>

              <p className="mt-1 font-medium">
                {decision.decision}
              </p>

            </div>

            <div>

              <p className="text-xs text-gray-500">
                Approved Amount
              </p>

              <p className="mt-1 font-medium">
                ₹{decision.amount}
              </p>

            </div>

          </div>

          <p className="mt-4 text-xs text-gray-500">

            Decision saved locally. No actual refund has been issued.

          </p>

        </div>

      )}

      {/* Error Handling */}

      {error && (

        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >

          {error}

        </p>

      )}

    </section>
  );
}
