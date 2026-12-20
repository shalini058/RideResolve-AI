import {
  AlertCircle,
  Clock,
  CheckCircle,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

import { backendService } from "../services/backendService";
import { useApi } from "../hooks/useApi";

export default function Dashboard() {
  const disputes = useApi(backendService.getDisputes);
  const refunds = useApi(backendService.getRefunds);

  const disputeList = disputes.data ?? [];
  const refundList = refunds.data ?? [];

  const pending = disputeList.filter(
    (d) => d.status === "Pending"
  ).length;

  const resolved = disputeList.filter(
    (d) => d.status === "Resolved"
  ).length;

  const totalRefund = refundList
    .filter((r) => r.decision === "Approved")
    .reduce((sum, r) => sum + r.amount, 0);

  const stats = [
    {
      title: "Total Disputes",
      value: disputeList.length,
      icon: AlertCircle,
      color: "text-blue-600",
    },
    {
      title: "Pending Disputes",
      value: pending,
      icon: Clock,
      color: "text-orange-600",
    },
    {
      title: "Resolved Disputes",
      value: resolved,
      icon: CheckCircle,
      color: "text-green-600",
    },
    {
      title: "Approved Refunds",
      value: `₹${totalRefund.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      color: "text-purple-600",
    },
  ];

  const loading = disputes.loading || refunds.loading;
  const error = disputes.error || refunds.error;

  function refreshDashboard() {
    void disputes.refresh();
    void refunds.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Dashboard
          </h1>

          <p className="text-gray-500 mt-1">
            Ride dispute resolution overview
          </p>
        </div>

        <button
          onClick={refreshDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error ? (
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          {error}
        </div>
      ) : loading ? (
        <div className="p-6 text-gray-500">
          Loading dashboard...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <Icon
                    size={24}
                    className={stat.color}
                  />

                  <p className="mt-4 text-sm text-gray-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold">
                    {stat.value}
                  </h2>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-5 text-xl font-semibold">
              Recent Disputes
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-gray-50">
                  <tr>
                    <th className="p-3">Ride ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {disputeList.slice(0, 5).map((d) => (
                    <tr
                      key={d.id}
                      className="border-b border-gray-100"
                    >
                      <td className="p-3">{d.rideId}</td>
                      <td className="p-3">{d.customerName}</td>
                      <td className="p-3">{d.category}</td>
                      <td className="p-3">{d.priority}</td>
                      <td className="p-3">{d.status}</td>
                      <td className="p-3">₹{d.amount}</td>
                    </tr>
                  ))}

                  {disputeList.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-8 text-center text-gray-500"
                      >
                        No disputes found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}