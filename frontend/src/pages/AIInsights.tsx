
import { useState } from "react";
import type { ReactNode } from "react";

import {
  Sparkles,
  AlertTriangle,
  Wallet,
  TrendingUp,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  BrainCircuit,
  Activity,
} from "lucide-react";

import { backendService } from "../services/backendService";
import { useApi } from "../hooks/useApi";

import AIAnalysisPanel from "../components/AIAnalysisPanel";

// Load insights from backend APIs

async function loadInsights() {

  const [disputes, refunds, logs] = await Promise.all([
    backendService.getDisputes(),
    backendService.getRefunds(),
    backendService.getAuditLogs(),
  ]);

  const openDisputes = disputes.filter(
    (dispute) =>
      dispute.status === "Pending" ||
      dispute.status === "In Progress"
  );

  // Fetch deterministic refund recommendations.
  // This does not trigger paid LLM requests.

  const analyses = await Promise.all(
    openDisputes.map(async (dispute) => ({
      dispute,
      result: await backendService.getRefundRecommendation(
        dispute.id
      ),
    }))
  );

  return {
    disputes,
    refunds,
    logs,
    analyses,
  };

}

export default function AIInsights() {

  const [selectedDisputeId, setSelectedDisputeId] =
    useState("");

  const {
    data,
    loading,
    error,
    refresh,
  } = useApi(loadInsights);

  const disputes = data?.disputes ?? [];
  const refunds = data?.refunds ?? [];
  const logs = data?.logs ?? [];
  const analyses = data?.analyses ?? [];

  // Exclude disputes with final refund decisions

  const decidedIds = new Set(
    refunds
      .filter(
        (refund) =>
          refund.decision === "Approved" ||
          refund.decision === "Rejected"
      )
      .map((refund) => refund.disputeId)
  );

  // Prevent duplicate approved refunds for a ride

  const approvedRideIds = new Set(
    refunds
      .filter(
        (refund) => refund.decision === "Approved"
      )
      .map((refund) => refund.rideId)
  );

  const eligible = analyses.filter(
    ({ dispute, result }) =>
      result.eligible &&
      result.amount > 0 &&
      !decidedIds.has(dispute.id) &&
      !approvedRideIds.has(dispute.rideId)
  );

  // Avoid counting the same ride multiple times

  const potentialByRide = new Map<string, number>();

  eligible.forEach(({ dispute, result }) => {

    potentialByRide.set(
      dispute.rideId,
      Math.max(
        potentialByRide.get(dispute.rideId) || 0,
        result.amount
      )
    );

  });

  const potentialRefund = Array.from(
    potentialByRide.values()
  ).reduce(
    (total, amount) => total + amount,
    0
  );

  // Manual review cases

  const manualReview = analyses.filter(
    ({ dispute, result }) =>
      !decidedIds.has(dispute.id) &&
      (
        result.requiresManualReview ||
        refunds.some(
          (refund) =>
            refund.disputeId === dispute.id &&
            refund.decision === "Manual Review"
        )
      )
  );

  // Complaint category distribution

  const categories = Object.entries(
    disputes.reduce<Record<string, number>>(
      (result, dispute) => {

        result[dispute.category] =
          (result[dispute.category] || 0) + 1;

        return result;

      },
      {}
    )
  ).sort((a, b) => b[1] - a[1]);

  // Analysis activity history

  const analysisLogs = logs.filter(
    (log) => log.action === "ANALYSIS_GENERATED"
  );

  const llmAnalyses = analysisLogs.filter(
    (log) =>
      log.description.includes("using LLM.")
  ).length;

  const ruleBasedAnalyses = analysisLogs.filter(
    (log) =>
      log.description.includes("using Rule-Based.")
  ).length;

  const selectedDispute = disputes.find(
    (dispute) => dispute.id === selectedDisputeId
  );

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="flex items-center gap-3 text-3xl font-bold">

            <Sparkles className="text-purple-600" />

            AI Insights

          </h1>

          <p className="mt-2 text-gray-500">
            Complaint patterns and intelligent resolution opportunities.
          </p>

        </div>

        <button
          onClick={() => void refresh()}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-black px-4 py-3 text-sm text-white disabled:opacity-50"
        >

          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          Refresh

        </button>

      </div>

      {/* Error Handling */}

      {error && (

        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">

          <AlertCircle size={22} />

          <div className="flex-1">

            <p className="font-semibold">
              Unable to load insights
            </p>

            <p className="mt-1 text-sm">
              {error}
            </p>

          </div>

          <button
            onClick={() => void refresh()}
            disabled={loading}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            Retry
          </button>

        </div>

      )}

      {/* Loading State */}

      {loading && (

        <div className="flex items-center justify-center gap-3 rounded-xl border bg-white p-12 text-gray-500">

          <LoaderCircle
            size={24}
            className="animate-spin"
          />

          Loading investigation insights...

        </div>

      )}

      {!loading && !error && (

        <>

          {/* AI Information Banner */}

          <div className="flex items-start gap-3 rounded-xl border border-purple-100 bg-purple-50 p-5 text-sm text-purple-700">

            <BrainCircuit
              size={24}
              className="shrink-0"
            />

            <div>

              <p className="font-semibold">
                Hybrid Intelligence Engine
              </p>

              <p className="mt-1">
                Refund eligibility is calculated using backend
                business rules. LLM analysis provides additional
                recommendations when available. Refund decisions
                require human action.
              </p>

            </div>

          </div>

          {/* Refund Insight Cards */}

          <div className="grid gap-5 md:grid-cols-3">

            <InsightCard
              title="Potential Refund Rides"
              value={String(potentialByRide.size)}
              icon={<TrendingUp size={24} />}
            />

            <InsightCard
              title="Potential Refund Exposure"
              value={`₹${potentialRefund.toLocaleString("en-IN")}`}
              icon={<Wallet size={24} />}
            />

            <InsightCard
              title="Manual Review Cases"
              value={String(manualReview.length)}
              icon={<AlertTriangle size={24} />}
            />

          </div>

          {/* AI Usage Statistics */}

          <div className="grid gap-5 md:grid-cols-3">

            <InsightCard
              title="Total Analysis Events"
              value={String(analysisLogs.length)}
              icon={<Activity size={24} />}
            />

            <InsightCard
              title="LLM Analysis Events"
              value={String(llmAnalyses)}
              icon={<BrainCircuit size={24} />}
            />

            <InsightCard
              title="Rule-Based Analysis Events"
              value={String(ruleBasedAnalyses)}
              icon={<Sparkles size={24} />}
            />

          </div>

          {/* Interactive AI Investigation */}

          <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">

            <h2 className="flex items-center gap-2 text-lg font-semibold">

              <BrainCircuit
                size={22}
                className="text-purple-600"
              />

              Intelligent Dispute Investigation

            </h2>

            <p className="text-sm text-gray-500">
              Select a dispute to generate an investigation
              summary, refund recommendation and customer response.
            </p>

            <select
              aria-label="Select dispute for AI analysis"
              value={selectedDisputeId}
              onChange={(e) =>
                setSelectedDisputeId(e.target.value)
              }
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm"
            >

              <option value="">
                Select a dispute
              </option>

              {disputes.map((dispute) => (

                <option
                  key={dispute.id}
                  value={dispute.id}
                >

                  {dispute.rideId} — {dispute.customerName}
                  {" — "}
                  {dispute.category}
                  {" — "}
                  {dispute.status}

                </option>

              ))}

            </select>

            {selectedDispute ? (

              <>

                <AIAnalysisPanel
                  key={selectedDispute.id}
                  dispute={selectedDispute}
                />

                <p className="text-xs text-gray-500">
                  Refresh this page after generating an analysis
                  or saving a refund decision to update the
                  dashboard statistics.
                </p>

              </>

            ) : (

              <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">

                <Sparkles
                  size={32}
                  className="mx-auto mb-3 text-purple-400"
                />

                <p className="text-sm">
                  Select a dispute to begin investigation.
                </p>

              </div>

            )}

          </section>

          {/* Complaint Patterns */}

          <section className="rounded-xl border border-gray-200 bg-white p-6">

            <h2 className="mb-6 text-lg font-semibold">
              Complaint Patterns
            </h2>

            <div className="space-y-5">

              {categories.map(([category, count]) => (

                <div key={category}>

                  <div className="mb-2 flex justify-between text-sm">

                    <span>{category}</span>

                    <span>

                      {count} disputes
                      {" · "}
                      {((count / disputes.length) * 100)
                        .toFixed(1)}%

                    </span>

                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-gray-100">

                    <div
                      className="h-full rounded-full bg-purple-600"
                      style={{
                        width: `${(count / disputes.length) * 100}%`,
                      }}
                    />

                  </div>

                </div>

              ))}

              {categories.length === 0 && (

                <p className="text-sm text-gray-500">
                  No complaint patterns available.
                </p>

              )}

            </div>

          </section>

          {/* Refund Opportunities */}

          <section className="rounded-xl border border-gray-200 bg-white p-6">

            <h2 className="mb-5 text-lg font-semibold">
              Refund Opportunities
            </h2>

            <div className="space-y-4">

              {eligible.map(({ dispute, result }) => (

                <div
                  key={dispute.id}
                  className="rounded-lg border border-gray-200 p-4"
                >

                  <div className="flex flex-wrap justify-between gap-3">

                    <div>

                      <h3 className="font-semibold">

                        {dispute.rideId} — {dispute.category}

                      </h3>

                      <p className="mt-1 text-xs text-gray-500">

                        {dispute.customerName}

                      </p>

                    </div>

                    <span className="font-semibold text-green-600">

                      ₹{result.amount.toLocaleString("en-IN")}

                    </span>

                  </div>

                  <p className="mt-2 text-sm text-gray-500">

                    {result.reason}

                  </p>

                  <p className="mt-2 text-sm text-purple-700">

                    {result.recommendation}

                  </p>

                  {result.requiresManualReview && (

                    <p className="mt-3 flex items-center gap-2 rounded-lg bg-orange-50 p-3 text-sm text-orange-700">

                      <AlertTriangle size={16} />

                      Manual verification required

                    </p>

                  )}

                  <button
                    onClick={() =>
                      setSelectedDisputeId(dispute.id)
                    }
                    className="mt-4 rounded-lg bg-purple-600 px-4 py-2 text-sm text-white hover:bg-purple-700"
                  >

                    Select for Investigation

                  </button>

                </div>

              ))}

              {eligible.length === 0 && (

                <p className="text-sm text-gray-500">
                  No new refund opportunities identified.
                </p>

              )}

            </div>

          </section>

          {/* AI Activity History */}

          <section className="rounded-xl border border-gray-200 bg-white p-6">

            <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">

              <Activity
                size={20}
                className="text-purple-600"
              />

              Recent Analysis Activity

            </h2>

            <div className="space-y-4">

              {analysisLogs.slice(0, 10).map((log) => (

                <div
                  key={log.id}
                  className="flex items-start gap-4 rounded-lg border border-gray-200 p-4"
                >

                  <div className="rounded-lg bg-purple-50 p-3 text-purple-600">

                    <Sparkles size={20} />

                  </div>

                  <div className="flex-1">

                    <p className="font-semibold">
                      Analysis Generated
                    </p>

                    <p className="mt-1 text-sm text-gray-600">

                      {log.description}

                    </p>

                    <p className="mt-2 text-xs text-gray-500">

                      {new Date(log.createdAt)
                        .toLocaleString("en-IN")}

                    </p>

                  </div>

                </div>

              ))}

              {analysisLogs.length === 0 && (

                <p className="text-sm text-gray-500">
                  No analysis activity recorded yet.
                </p>

              )}

            </div>

          </section>

          <p className="text-xs text-gray-500">
            AI recommendations are advisory. Refund exposure is
            estimated using business rules. No actual financial
            transactions are performed.
          </p>

        </>

      )}

    </div>
  );
}

function InsightCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: ReactNode;
}) {

  return (

    <div className="rounded-xl border border-gray-200 bg-white p-6">

      <div className="flex justify-between gap-3">

        <p className="text-sm text-gray-500">
          {title}
        </p>

        <div className="text-purple-600">
          {icon}
        </div>

      </div>

      <h2 className="mt-4 text-3xl font-bold">
        {value}
      </h2>

    </div>

  );
}
