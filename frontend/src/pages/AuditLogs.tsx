
import { useState } from "react";

import {
  Activity,
  Search,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
  CheckCircle,
  Sparkles,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";

import { backendService } from "../services/backendService";
import { useApi } from "../hooks/useApi";

export default function AuditLogs() {

  // Fetch real audit logs from FastAPI

  const {
    data,
    loading,
    error,
    refresh,
  } = useApi(backendService.getAuditLogs);

  const logs = data ?? [];

  const [search, setSearch] = useState("");
  const [action, setAction] = useState("All");

  // Audit statistics

  const approvedRefunds = logs.filter(
    (log) => log.action === "REFUND_APPROVED"
  ).length;

  const generatedAnalyses = logs.filter(
    (log) => log.action === "ANALYSIS_GENERATED"
  ).length;

  // Available action filters

  const actions = [
    ...new Set(logs.map((log) => log.action)),
  ].sort();

  // Search and filter

  const filteredLogs = logs.filter((log) => {

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      log.action,
      log.action.replace(/_/g, " "),
      log.entityId,
      log.description,
      log.performedBy,
    ].some((value) =>
      value.toLowerCase().includes(query)
    );

    const matchesAction =
      action === "All" || log.action === action;

    return matchesSearch && matchesAction;

  });

  function getActionColor(action: string) {

    switch (action) {

      case "REFUND_APPROVED":
        return "bg-green-100 text-green-700";

      case "REFUND_REJECTED":
      case "DISPUTE_DELETED":
        return "bg-red-100 text-red-700";

      case "ANALYSIS_GENERATED":
        return "bg-purple-100 text-purple-700";

      case "MANUAL_REVIEW":
        return "bg-orange-100 text-orange-700";

      case "DISPUTE_CREATED":
        return "bg-blue-100 text-blue-700";

      default:
        return "bg-gray-100 text-gray-700";

    }

  }

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Audit Logs
          </h1>

          <p className="mt-1 text-gray-500">
            Track application activities and support decisions.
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
              Unable to load audit logs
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

          Loading audit activities...

        </div>

      )}

      {!loading && !error && (

        <>

          {/* Audit Statistics */}

          <div className="grid gap-5 md:grid-cols-3">

            <StatCard
              title="Total Events"
              value={String(logs.length)}
              description="Recorded application activities"
              icon={ShieldCheck}
              color="bg-blue-50 text-blue-600"
            />

            <StatCard
              title="Analyses Generated"
              value={String(generatedAnalyses)}
              description="AI and rule-based analysis events"
              icon={Sparkles}
              color="bg-purple-50 text-purple-600"
            />

            <StatCard
              title="Refund Approvals"
              value={String(approvedRefunds)}
              description="Recorded refund approval events"
              icon={CheckCircle}
              color="bg-green-50 text-green-600"
            />

          </div>

          {/* Search and Filters */}

          <div className="flex flex-wrap gap-4 rounded-xl border border-gray-200 bg-white p-5">

            <div className="flex min-w-64 flex-1 items-center gap-3 rounded-lg border px-4">

              <Search
                size={20}
                className="text-gray-400"
              />

              <input
                aria-label="Search audit logs"
                placeholder="Search audit activities..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full py-3 text-sm outline-none"
              />

            </div>

            <select
              aria-label="Filter audit action"
              value={action}
              onChange={(e) =>
                setAction(e.target.value)
              }
              className="rounded-lg border px-4 py-3 text-sm"
            >

              <option value="All">
                All Actions
              </option>

              {actions.map((item) => (

                <option key={item} value={item}>

                  {item.replace(/_/g, " ")}

                </option>

              ))}

            </select>

            <button
              onClick={() => {
                setSearch("");
                setAction("All");
              }}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100"
            >
              Reset Filters
            </button>

          </div>

          {/* Audit Logs Table */}

          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">

            <table className="w-full text-left text-sm">

              <thead className="bg-gray-50 text-gray-500">

                <tr>

                  <th className="p-4">Action</th>
                  <th className="p-4">Entity ID</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Performed By</th>
                  <th className="p-4">Timestamp</th>

                </tr>

              </thead>

              <tbody>

                {filteredLogs.map((log) => (

                  <tr
                    key={log.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >

                    <td className="p-4">

                      <div
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${getActionColor(log.action)}`}
                      >

                        <Activity size={14} />

                        {log.action.replace(/_/g, " ")}

                      </div>

                    </td>

                    <td
                      className="p-4"
                      title={log.entityId}
                    >

                      {log.entityId.length > 16
                        ? `${log.entityId.slice(0, 16)}...`
                        : log.entityId}

                    </td>

                    <td className="max-w-md p-4 text-gray-600">

                      {log.description}

                    </td>

                    <td className="p-4">

                      <span className="rounded-lg bg-gray-100 px-3 py-1 text-xs font-medium">

                        {log.performedBy}

                      </span>

                    </td>

                    <td className="whitespace-nowrap p-4 text-gray-500">

                      {new Date(log.createdAt)
                        .toLocaleString("en-IN")}

                    </td>

                  </tr>

                ))}

                {/* Empty State */}

                {filteredLogs.length === 0 && (

                  <tr>

                    <td
                      colSpan={5}
                      className="p-12 text-center text-gray-500"
                    >

                      <Activity
                        size={40}
                        className="mx-auto mb-4 text-gray-400"
                      />

                      <p className="font-semibold">
                        No audit activities found.
                      </p>

                      <p className="mt-2 text-sm">

                        {logs.length === 0
                          ? "Application activities will appear here."
                          : "Try changing your search or filters."}

                      </p>

                    </td>

                  </tr>

                )}

              </tbody>

            </table>

            <div className="border-t p-4 text-sm text-gray-500">

              Showing {filteredLogs.length} of {logs.length} audit events

            </div>

          </div>

          <p className="text-xs text-gray-500">
            Audit events are stored in PostgreSQL.
            Actor identities are simulated in this demo environment.
          </p>

        </>

      )}

    </div>
  );
}
