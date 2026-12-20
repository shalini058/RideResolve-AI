
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Wallet,
  CheckCircle,
  ClipboardList,
  Search,
  Eye,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";

import { backendService } from "../services/backendService";
import { useApi } from "../hooks/useApi";

export default function Refunds() {

  const navigate = useNavigate();

  // Fetch real refund records from FastAPI

  const {
    data,
    loading,
    error,
    refresh,
  } = useApi(backendService.getRefunds);

  const refunds = data ?? [];

  const [search, setSearch] = useState("");
  const [decision, setDecision] = useState("All");

  // Calculate refund statistics

  const approvedRefunds = refunds.filter(
    (refund) => refund.decision === "Approved"
  );

  const totalAmount = approvedRefunds.reduce(
    (total, refund) => total + refund.amount,
    0
  );

  // Search and filter refund records

  const filteredRefunds = refunds.filter((refund) => {

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      refund.id,
      refund.disputeId,
      refund.rideId,
      refund.reason,
    ].some((value) =>
      value.toLowerCase().includes(query)
    );

    const matchesDecision =
      decision === "All" ||
      refund.decision === decision;

    return matchesSearch && matchesDecision;
  });

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Refund Management
          </h1>

          <p className="mt-1 text-gray-500">
            Monitor refund decisions and approved amounts.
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
              Unable to load refund records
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

          Loading refund records...

        </div>

      )}

      {!loading && !error && (

        <>

          {/* Refund Statistics */}

          <div className="grid gap-5 md:grid-cols-3">

            <StatCard
              title="Total Decisions"
              value={String(refunds.length)}
              description="Recorded refund decisions"
              icon={ClipboardList}
              color="bg-blue-50 text-blue-600"
            />

            <StatCard
              title="Approved Refunds"
              value={String(approvedRefunds.length)}
              description="Approved refund decisions"
              icon={CheckCircle}
              color="bg-green-50 text-green-600"
            />

            <StatCard
              title="Approved Amount"
              value={`₹${totalAmount.toLocaleString("en-IN")}`}
              description="Total approved amount"
              icon={Wallet}
              color="bg-purple-50 text-purple-600"
            />

          </div>

          {/* Search and Filters */}

          <div className="flex flex-wrap gap-4 rounded-xl border border-gray-200 bg-white p-5">

            <div className="flex min-w-64 flex-1 items-center gap-3 rounded-lg border border-gray-200 px-4">

              <Search
                size={18}
                className="text-gray-400"
              />

              <input
                aria-label="Search refunds"
                placeholder="Search refunds..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full py-3 text-sm outline-none"
              />

            </div>

            <select
              aria-label="Filter by decision"
              value={decision}
              onChange={(e) =>
                setDecision(e.target.value)
              }
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm"
            >

              <option value="All">
                All Decisions
              </option>

              <option>Approved</option>
              <option>Rejected</option>
              <option>Manual Review</option>

            </select>

            <button
              onClick={() => {
                setSearch("");
                setDecision("All");
              }}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100"
            >
              Reset Filters
            </button>

          </div>

          {/* Refund History Table */}

          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="bg-gray-50 text-gray-500">

                <tr>

                  {[
                    "Refund ID",
                    "Dispute ID",
                    "Ride ID",
                    "Amount",
                    "Reason",
                    "Decision",
                    "Date",
                    "Action",
                  ].map((heading) => (

                    <th
                      key={heading}
                      className="p-4 font-medium"
                    >
                      {heading}
                    </th>

                  ))}

                </tr>

              </thead>

              <tbody>

                {filteredRefunds.map((refund) => (

                  <tr
                    key={refund.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >

                    <td
                      className="p-4 font-semibold"
                      title={refund.id}
                    >
                      {refund.id.slice(0, 12)}...
                    </td>

                    <td
                      className="p-4"
                      title={refund.disputeId}
                    >
                      {refund.disputeId.slice(0, 12)}...
                    </td>

                    <td className="p-4">
                      {refund.rideId}
                    </td>

                    <td className="p-4 font-semibold">
                      ₹{refund.amount.toLocaleString("en-IN")}
                    </td>

                    <td className="max-w-64 whitespace-normal p-4 text-gray-600">
                      {refund.reason}
                    </td>

                    <td className="p-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          refund.decision === "Approved"
                            ? "bg-green-100 text-green-700"
                            : refund.decision === "Rejected"
                            ? "bg-red-100 text-red-700"
                            : refund.decision === "Manual Review"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {refund.decision}
                      </span>

                    </td>

                    <td className="p-4 text-gray-500">

                      {new Date(refund.createdAt)
                        .toLocaleDateString("en-IN")}

                    </td>

                    <td className="p-4">

                      <button
                        aria-label={`View dispute ${refund.disputeId}`}
                        title="View Dispute"
                        onClick={() =>
                          navigate(
                            `/disputes/${refund.disputeId}`
                          )
                        }
                        className="rounded-lg p-2 hover:bg-gray-200"
                      >
                        <Eye size={18} />
                      </button>

                    </td>

                  </tr>

                ))}

                {/* Empty State */}

                {filteredRefunds.length === 0 && (

                  <tr>

                    <td
                      colSpan={8}
                      className="p-12 text-center text-gray-500"
                    >

                      <Wallet
                        size={40}
                        className="mx-auto mb-4 text-gray-400"
                      />

                      <p className="font-semibold">
                        No refund records found.
                      </p>

                      <p className="mt-2 text-sm">

                        {refunds.length === 0
                          ? "Refund decisions will appear here after investigation."
                          : "Try changing your search or filters."}

                      </p>

                    </td>

                  </tr>

                )}

              </tbody>

            </table>

            <div className="border-t p-4 text-sm text-gray-500">

              Showing {filteredRefunds.length} of {refunds.length} refund records

            </div>

          </div>

          <p className="text-xs text-gray-500">
            Demo environment. Refund decisions are stored in PostgreSQL.
            No actual financial transactions are performed.
          </p>

        </>

      )}

    </div>
  );
}
