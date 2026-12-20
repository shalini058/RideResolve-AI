import { useState } from "react";
import type { FormEvent } from "react";

import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { backendService } from "../services/backendService";
import { useApi } from "../hooks/useApi";

import type {
  DisputeCategory,
  Priority,
} from "../types/dispute";

export default function CreateDispute() {
  const navigate = useNavigate();

  const rides = useApi(backendService.getRides);

  const [rideId, setRideId] = useState("");
  const [customerName, setCustomerName] = useState("");

  const [category, setCategory] =
    useState<DisputeCategory>("Incorrect Fare");

  const [priority, setPriority] =
    useState<Priority>("Medium");

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleRideChange(id: string) {
    setRideId(id);

    const ride = rides.data?.find((r) => r.id === id);

    setCustomerName(ride?.customerName ?? "");
    setAmount(ride ? String(ride.actualFare) : "");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    if (!rideId || !customerName.trim()) {
      setError("Please select a valid ride.");
      return;
    }

    if (description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }

    if (
      amount.trim() === "" ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) < 0
    ) {
      setError("Enter a valid amount.");
      return;
    }

    setLoading(true);

    try {
      await backendService.createDispute({
        rideId,
        customerName,
        category,
        priority,
        description: description.trim(),
        amount: Number(amount),
      });

      navigate("/disputes");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create dispute."
      );

    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-green-600";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <button
        onClick={() => navigate("/disputes")}
        className="flex items-center gap-2 text-gray-600"
      >
        <ArrowLeft size={18} />
        Back to Disputes
      </button>

      <div>
        <h1 className="text-3xl font-bold">
          Create Dispute
        </h1>

        <p className="mt-1 text-gray-500">
          Register a new customer ride dispute
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border bg-white p-6"
      >
        {(error || rides.error) && (
          <div className="rounded-lg bg-red-50 p-3 text-red-600">
            {error || rides.error}
          </div>
        )}

        <label className="block font-medium">
          Select Ride

          <select
            value={rideId}
            onChange={(e) => handleRideChange(e.target.value)}
            className={inputClass}
            required
            disabled={rides.loading}
          >
            <option value="">
              {rides.loading ? "Loading rides..." : "Select a ride"}
            </option>

            {rides.data?.map((ride) => (
              <option key={ride.id} value={ride.id}>
                {ride.id} - {ride.customerName}
              </option>
            ))}
          </select>
        </label>

        <label className="block font-medium">
          Customer Name

          <input
            value={customerName}
            readOnly
            className={`${inputClass} bg-gray-50`}
          />
        </label>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="block font-medium">
            Category

            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as DisputeCategory)
              }
              className={inputClass}
            >
              {[
                "Incorrect Fare",
                "Cancellation",
                "Payment Failure",
                "Driver Behavior",
                "Other",
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className="block font-medium">
            Priority

            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as Priority)
              }
              className={inputClass}
            >
              {["Low", "Medium", "High", "Critical"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block font-medium">
          Disputed Amount (₹)

          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={inputClass}
            required
          />
        </label>

        <label className="block font-medium">
          Description

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            minLength={10}
            maxLength={2000}
            className={inputClass}
            placeholder="Describe the customer complaint..."
            required
          />
        </label>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/disputes")}
            className="rounded-lg border px-5 py-3"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading || rides.loading}
            className="rounded-lg bg-black px-5 py-3 text-white disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Dispute"}
          </button>
        </div>
      </form>
    </div>
  );
}