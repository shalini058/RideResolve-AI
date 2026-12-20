import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, RefreshCw } from "lucide-react";

import { backendService } from "../services/backendService";
import { useApi } from "../hooks/useApi";

export default function Disputes() {
  const { data, loading, error, refresh } = useApi(
    backendService.getDisputes
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");

  const disputes = data ?? [];

  const filtered = disputes.filter((d) => {
    const query = search.toLowerCase();

    const matchesSearch = [
      d.id,
      d.rideId,
      d.customerName,
      d.category,
    ].some((value) =>
      value.toLowerCase().includes(query)
    );

    return (
      matchesSearch &&
      (status === "All" || d.status === status) &&
      (priority === "All" || d.priority === priority)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Disputes
          </h1>

          <p className="mt-1 text-gray-500">
            Manage customer ride disputes
          </p>
        </div>

        <Link
          to="/disputes/new"
          className="flex items-center gap-2 rounded-lg bg-black px-4 py-3 text-white"
        >
          <Plus size={18} />
          Create Dispute
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <div className="flex min-w-48 flex-1 items-center gap-2 rounded-lg border px-3">
          <Search size={18} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search disputes..."
            className="w-full py-2 outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border p-2"
        >
          {[
            "All",
            "Pending",
            "In Progress",
            "Resolved",
            "Rejected",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="rounded-lg border p-2"
        >
          {[
            "All",
            "Low",
            "Medium",
            "High",
            "Critical",
          ].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>

        <button
          onClick={() => void refresh()}
          disabled={loading}
          className="rounded-lg border px-3"
          aria-label="Refresh disputes"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {error ? (
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          {error}
        </div>
      ) : loading ? (
        <div className="p-6">Loading disputes...</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                {[
                  "Ride ID",
                  "Customer",
                  "Category",
                  "Priority",
                  "Status",
                  "Amount",
                  "Action",
                ].map((heading) => (
                  <th key={heading} className="p-4">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.map((d) => (
                <tr key={d.id} className="border-t">
                  <td className="p-4">{d.rideId}</td>
                  <td className="p-4">{d.customerName}</td>
                  <td className="p-4">{d.category}</td>
                  <td className="p-4">{d.priority}</td>
                  <td className="p-4">{d.status}</td>
                  <td className="p-4">₹{d.amount}</td>

                  <td className="p-4">
                    <Link
                      to={`/disputes/${d.id}`}
                      className="font-medium text-blue-600"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center text-gray-500"
                  >
                    No disputes found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}