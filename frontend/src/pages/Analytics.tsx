
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  BarChart3,
} from "lucide-react";

import { backendService } from "../services/backendService";
import { useApi } from "../hooks/useApi";

const COLORS = [
  "#16a34a",
  "#2563eb",
  "#9333ea",
  "#f59e0b",
  "#dc2626",
  "#64748b",
];

const DECISION_COLORS: Record<string, string> = {
  Approved: "#16a34a",
  Rejected: "#dc2626",
  "Manual Review": "#f59e0b",
};

const PRIORITY_COLORS: Record<string, string> = {
  Low: "#16a34a",
  Medium: "#2563eb",
  High: "#f59e0b",
  Critical: "#dc2626",
};

// Fetch operational data from backend

async function loadAnalytics() {

  const [disputes, refunds, rides, logs] =
    await Promise.all([
      backendService.getDisputes(),
      backendService.getRefunds(),
      backendService.getRides(),
      backendService.getAuditLogs(),
    ]);

  return {
    disputes,
    refunds,
    rides,
    logs,
  };

}

// Reusable distribution calculator

function getDistribution(values: string[]) {

  return Object.entries(
    values.reduce<Record<string, number>>(
      (result, value) => {

        result[value] = (result[value] || 0) + 1;

        return result;

      },
      {}
    )
  ).map(([name, count]) => ({
    name,
    count,
  }));

}

export default function Analytics() {

  const {
    data,
    loading,
    error,
    refresh,
  } = useApi(loadAnalytics);

  const disputes = data?.disputes ?? [];
  const refunds = data?.refunds ?? [];
  const rides = data?.rides ?? [];
  const logs = data?.logs ?? [];

  // Dispute statistics

  const resolved = disputes.filter(
    (dispute) => dispute.status === "Resolved"
  ).length;

  const openDisputes = disputes.filter(
    (dispute) =>
      dispute.status === "Pending" ||
      dispute.status === "In Progress"
  ).length;

  const resolutionRate = disputes.length
    ? (resolved / disputes.length) * 100
    : 0;

  // Refund statistics

  const approved = refunds.filter(
    (refund) => refund.decision === "Approved"
  );

  const totalAmount = approved.reduce(
    (total, refund) => total + refund.amount,
    0
  );

  const averageRefund = approved.length
    ? totalAmount / approved.length
    : 0;

  // Ride statistics

  const cancelledRides = rides.filter(
    (ride) => ride.status === "Cancelled"
  ).length;

  const cancellationRate = rides.length
    ? (cancelledRides / rides.length) * 100
    : 0;

  // Daily dispute volume

  const dailyData = Object.entries(
    disputes.reduce<Record<string, number>>(
      (result, dispute) => {

        const date = dispute.createdAt.slice(0, 10);

        result[date] = (result[date] || 0) + 1;

        return result;

      },
      {}
    )
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({
      date,
      count,
    }));

  // Complaint category distribution

  const categoryData = getDistribution(
    disputes.map((dispute) => dispute.category)
  );

  // Priority distribution

  const priorityData = getDistribution(
    disputes.map((dispute) => dispute.priority)
  );

  // Dispute status distribution

  const statusData = getDistribution(
    disputes.map((dispute) => dispute.status)
  );

  // Refund decision distribution

  const refundData = getDistribution(
    refunds.map((refund) => refund.decision)
  );

  // AI usage statistics

  const analysisLogs = logs.filter(
    (log) => log.action === "ANALYSIS_GENERATED"
  );

  const llmCount = analysisLogs.filter(
    (log) => log.description.includes("using LLM.")
  ).length;

  const ruleBasedCount = analysisLogs.filter(
    (log) =>
      log.description.includes("using Rule-Based.")
  ).length;

  const otherCount =
    analysisLogs.length - llmCount - ruleBasedCount;

  const aiData = [
    {
      name: "LLM",
      count: llmCount,
    },
    {
      name: "Rule-Based",
      count: ruleBasedCount,
    },
    {
      name: "Unknown",
      count: otherCount,
    },
  ];

  // Operational KPI cards

  const metrics = [

    {
      title: "Total Disputes",
      value: String(disputes.length),
      description: "All recorded disputes",
      color: "text-blue-600",
    },

    {
      title: "Open Disputes",
      value: String(openDisputes),
      description: "Pending or in progress",
      color: "text-orange-600",
    },

    {
      title: "Resolution Rate",
      value: `${resolutionRate.toFixed(1)}%`,
      description: "Resolved disputes / total disputes",
      color: "text-green-600",
    },

    {
      title: "Average Approved Refund",
      value: `₹${averageRefund.toFixed(2)}`,
      description: "Average amount per approval",
      color: "text-purple-600",
    },

    {
      title: "Total Approved Refunds",
      value: String(approved.length),
      description: "Recorded refund approvals",
      color: "text-green-600",
    },

    {
      title: "Total Approved Amount",
      value: `₹${totalAmount.toLocaleString("en-IN")}`,
      description: "Combined approved refund amount",
      color: "text-purple-600",
    },

    {
      title: "Total Rides",
      value: String(rides.length),
      description: "Available ride records",
      color: "text-blue-600",
    },

    {
      title: "Ride Cancellation Rate",
      value: `${cancellationRate.toFixed(1)}%`,
      description: "Cancelled rides / total rides",
      color: "text-red-600",
    },

    {
      title: "Analysis Events",
      value: String(analysisLogs.length),
      description: "LLM and rule-based analysis activity",
      color: "text-purple-600",
    },

  ];

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Operational Analytics
          </h1>

          <p className="mt-1 text-gray-500">
            Measure dispute, refund and investigation performance.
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
              Unable to load analytics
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

          Loading operational analytics...

        </div>

      )}

      {!loading && !error && (

        <>

          {/* KPI Cards */}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {metrics.map((metric) => (

              <div
                key={metric.title}
                className="rounded-xl border border-gray-200 bg-white p-6 transition-shadow hover:shadow-md"
              >

                <p className="text-sm text-gray-500">

                  {metric.title}

                </p>

                <h2
                  className={`mt-3 text-3xl font-bold ${metric.color}`}
                >

                  {metric.value}

                </h2>

                <p className="mt-2 text-xs text-gray-400">

                  {metric.description}

                </p>

              </div>

            ))}

          </div>

          {/* Daily Dispute Volume */}

          <section className="rounded-xl border border-gray-200 bg-white p-6">

            <h2 className="mb-6 text-lg font-semibold">

              Daily Dispute Volume

            </h2>

            {dailyData.length > 0 ? (

              <ResponsiveContainer width="100%" height={350}>

                <BarChart data={dailyData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="date" />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Bar
                    dataKey="count"
                    name="Disputes"
                    fill="#16a34a"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={60}
                  />

                </BarChart>

              </ResponsiveContainer>

            ) : (

              <EmptyChart />

            )}

          </section>

          {/* Complaint and Priority Analytics */}

          <div className="grid gap-6 xl:grid-cols-2">

            {/* Complaint Distribution */}

            <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-6">

              <h2 className="mb-6 text-lg font-semibold">

                Complaint Distribution

              </h2>

              {categoryData.length > 0 ? (

                <ResponsiveContainer width="100%" height={320}>

                  <PieChart>

                    <Pie
                      data={categoryData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={95}
                      paddingAngle={3}
                    >

                      {categoryData.map((item, index) => (

                        <Cell
                          key={item.name}
                          fill={COLORS[index % COLORS.length]}
                        />

                      ))}

                    </Pie>

                    <Tooltip />

                    <Legend />

                  </PieChart>

                </ResponsiveContainer>

              ) : (

                <EmptyChart />

              )}

            </section>

            {/* Priority Distribution */}

            <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-6">

              <h2 className="mb-6 text-lg font-semibold">

                Priority Distribution

              </h2>

              {priorityData.length > 0 ? (

                <ResponsiveContainer width="100%" height={320}>

                  <BarChart data={priorityData}>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="name" />

                    <YAxis allowDecimals={false} />

                    <Tooltip />

                    <Bar
                      dataKey="count"
                      name="Disputes"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={60}
                    >

                      {priorityData.map((item) => (

                        <Cell
                          key={item.name}
                          fill={
                            PRIORITY_COLORS[item.name] ||
                            "#64748b"
                          }
                        />

                      ))}

                    </Bar>

                  </BarChart>

                </ResponsiveContainer>

              ) : (

                <EmptyChart />

              )}

            </section>

          </div>

          {/* Dispute Status and Refund Decisions */}

          <div className="grid gap-6 xl:grid-cols-2">

            <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-6">

              <h2 className="mb-6 text-lg font-semibold">

                Dispute Status Distribution

              </h2>

              {statusData.length > 0 ? (

                <ResponsiveContainer width="100%" height={320}>

                  <PieChart>

                    <Pie
                      data={statusData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={95}
                    >

                      {statusData.map((item, index) => (

                        <Cell
                          key={item.name}
                          fill={COLORS[index % COLORS.length]}
                        />

                      ))}

                    </Pie>

                    <Tooltip />

                    <Legend />

                  </PieChart>

                </ResponsiveContainer>

              ) : (

                <EmptyChart />

              )}

            </section>

            <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-6">

              <h2 className="mb-6 text-lg font-semibold">

                Refund Decision Distribution

              </h2>

              {refundData.length > 0 ? (

                <ResponsiveContainer width="100%" height={320}>

                  <PieChart>

                    <Pie
                      data={refundData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={95}
                    >

                      {refundData.map((item) => (

                        <Cell
                          key={item.name}
                          fill={
                            DECISION_COLORS[item.name] ||
                            "#64748b"
                          }
                        />

                      ))}

                    </Pie>

                    <Tooltip />

                    <Legend />

                  </PieChart>

                </ResponsiveContainer>

              ) : (

                <EmptyChart />

              )}

            </section>

          </div>

          {/* AI Engine Usage */}

          <section className="rounded-xl border border-gray-200 bg-white p-6">

            <h2 className="mb-2 text-lg font-semibold">

              AI Engine Usage

            </h2>

            <p className="mb-6 text-sm text-gray-500">

              Comparison of LLM-generated and rule-based
              investigation events.

            </p>

            {analysisLogs.length > 0 ? (

              <ResponsiveContainer width="100%" height={300}>

                <BarChart data={aiData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="name" />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Bar
                    dataKey="count"
                    name="Analysis Events"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={70}
                  >

                    {aiData.map((item, index) => (

                      <Cell
                        key={item.name}
                        fill={
                          ["#9333ea", "#16a34a", "#64748b"][index]
                        }
                      />

                    ))}

                  </Bar>

                </BarChart>

              </ResponsiveContainer>

            ) : (

              <EmptyChart />

            )}

          </section>

          <p className="text-xs text-gray-500">

            Analytics are calculated from backend records.
            Refund amounts represent simulated approvals,
            not actual financial transactions.

          </p>

        </>

      )}

    </div>
  );
}

function EmptyChart() {

  return (

    <div className="flex h-64 flex-col items-center justify-center gap-3 text-gray-400">

      <BarChart3 size={40} />

      <p className="text-sm">
        No analytics data available.
      </p>

    </div>

  );

}
