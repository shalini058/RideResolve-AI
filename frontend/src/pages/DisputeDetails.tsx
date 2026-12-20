import { useCallback, useState } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  Car,
  CreditCard,
  AlertCircle,
} from "lucide-react";

import { backendService } from "../services/backendService";
import { useApi } from "../hooks/useApi";

import AIAnalysisPanel from "../components/AIAnalysisPanel";

import type { DisputeStatus } from "../types/dispute";

export default function DisputeDetails() {
  const { id } = useParams<{ id: string }>();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchDispute = useCallback(
    () => backendService.getDispute(id ?? ""),
    [id]
  );

  const dispute = useApi(fetchDispute);

  const rideId = dispute.data?.rideId;

  const fetchInvestigation = useCallback(
    () =>
      rideId
        ? backendService.investigateRide(rideId)
        : Promise.resolve(null),
    [rideId]
  );

  const investigation = useApi(fetchInvestigation);

  async function updateStatus(status: DisputeStatus) {
    if (!id) return;

    setSaving(true);
    setError("");

    try {
      await backendService.updateDispute(id, { status });
      await dispute.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Update failed."
      );
    } finally {
      setSaving(false);
    }
  }

  if (dispute.loading) {
    return <div className="p-6">Loading dispute...</div>;
  }

  if (dispute.error || !dispute.data) {
    return (
      <div className="p-6 text-red-600">
        {dispute.error || "Dispute not found."}
      </div>
    );
  }

  const d = dispute.data;
  const result = investigation.data;

  return (
    <div className="space-y-6">
      <Link
        to="/disputes"
        className="flex items-center gap-2 text-gray-600"
      >
        <ArrowLeft size={18} />
        Back to Disputes
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Dispute Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {d.id}
          </p>
        </div>

        <select
          value={d.status}
          disabled={saving}
          onChange={(e) =>
            void updateStatus(e.target.value as DisputeStatus)
          }
          className="rounded-lg border bg-white p-3"
        >
          {[
            "Pending",
            "In Progress",
            "Resolved",
            "Rejected",
          ].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      <div className="rounded-xl border bg-white p-6">
        <h2 className="mb-5 text-xl font-semibold">
          Customer Information
        </h2>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
          {[
            ["Customer", d.customerName],
            ["Ride ID", d.rideId],
            ["Category", d.category],
            ["Priority", d.priority],
            ["Disputed Amount", `₹${d.amount}`],
            ["Created At", d.createdAt],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-sm text-gray-500">
                {label}
              </p>
              <p className="mt-1 font-semibold">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">
            Complaint Description
          </p>

          <p className="mt-2">{d.description}</p>
        </div>
      </div>

      {investigation.loading && (
        <div className="p-4">
          Investigating ride and payments...
        </div>
      )}

      {investigation.error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          {investigation.error}
        </div>
      )}

      {result && (
        <>
          <div className="rounded-xl border bg-white p-6">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-semibold">
              <Car size={22} />
              Ride Investigation
            </h2>

            <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
              {[
                ["Driver", result.ride.driverName],
                ["Pickup", result.ride.pickup],
                ["Destination", result.ride.destination],
                ["Ride Status", result.ride.status],
                ["Estimated Fare", `₹${result.ride.estimatedFare}`],
                ["Actual Fare", `₹${result.ride.actualFare}`],
                ["Total Paid", `₹${result.totalPaid}`],
                ["Excess Payment", `₹${result.excessPayment}`],
                ["Fare Difference", `₹${result.fareDifference}`],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-sm text-gray-500">
                    {label}
                  </p>

                  <p className="mt-1 font-semibold">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {result.possibleDuplicatePayment && (
              <div className="mt-5 flex items-center gap-2 rounded-lg bg-orange-50 p-4 text-orange-700">
                <AlertCircle size={20} />
                Possible duplicate payment detected.
              </div>
            )}

            {result.driverCancellation && (
              <div className="mt-5 rounded-lg bg-orange-50 p-4 text-orange-700">
                Driver cancelled the ride, but payment was collected.
              </div>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border bg-white p-6">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-semibold">
              <CreditCard size={22} />
              Payment Transactions
            </h2>

            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-3">Transaction</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {result.transactions.map((payment) => (
                  <tr key={payment.id} className="border-t">
                    <td className="p-3">
                      {payment.transactionId}
                    </td>
                    <td className="p-3">
                      {payment.method}
                    </td>
                    <td className="p-3">
                      ₹{payment.amount}
                    </td>
                    <td className="p-3">
                      {payment.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <AIAnalysisPanel key={d.id} dispute={d} />
    </div>
  );
}