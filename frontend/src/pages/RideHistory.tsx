
import { useState } from "react";

import {
  Search,
  Car,
  MapPin,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";

import { backendService } from "../services/backendService";
import { useApi } from "../hooks/useApi";

export default function RideHistory() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  // Fetch real ride records from FastAPI

  const {
    data,
    loading,
    error,
    refresh,
  } = useApi(backendService.getRides);

  const rides = data ?? [];

  // Ride statistics

  const completedRides = rides.filter(
    (ride) => ride.status === "Completed"
  ).length;

  const cancelledRides = rides.filter(
    (ride) => ride.status === "Cancelled"
  ).length;

  // Search and status filters

  const filteredRides = rides.filter((ride) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      ride.id,
      ride.customerName,
      ride.driverName,
      ride.pickup,
      ride.destination,
    ].some((value) =>
      value.toLowerCase().includes(query)
    );

    const matchesStatus =
      status === "All" || ride.status === status;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold">
            Ride History
          </h1>

          <p className="mt-1 text-gray-500">
            Monitor and investigate customer ride records.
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
              Unable to load ride records
            </p>

            <p className="mt-1 text-sm">{error}</p>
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

          Loading ride records...

        </div>
      )}

      {!loading && !error && (
        <>

          {/* Ride Statistics */}

          <div className="grid gap-4 sm:grid-cols-3">

            <div className="rounded-xl border border-gray-200 bg-white p-5">

              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Total Rides
                </p>

                <Car
                  size={22}
                  className="text-blue-600"
                />
              </div>

              <h2 className="mt-3 text-3xl font-bold">
                {rides.length}
              </h2>

            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">

              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Completed Rides
                </p>

                <CheckCircle
                  size={22}
                  className="text-green-600"
                />
              </div>

              <h2 className="mt-3 text-3xl font-bold text-green-600">
                {completedRides}
              </h2>

            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">

              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Cancelled Rides
                </p>

                <XCircle
                  size={22}
                  className="text-red-600"
                />
              </div>

              <h2 className="mt-3 text-3xl font-bold text-red-600">
                {cancelledRides}
              </h2>

            </div>

          </div>

          {/* Filters */}

          <div className="flex flex-wrap gap-4 rounded-xl border border-gray-200 bg-white p-5">

            <div className="flex min-w-48 flex-1 items-center gap-3 rounded-lg border px-4">

              <Search
                size={18}
                className="text-gray-400"
              />

              <input
                aria-label="Search rides"
                placeholder="Search rides, customers or drivers..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full py-3 text-sm outline-none"
              />

            </div>

            <select
              aria-label="Ride status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
              className="rounded-lg border px-4 py-3 text-sm"
            >
              <option value="All">All Rides</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>

          </div>

          {/* Record Count */}

          <p className="text-sm text-gray-500">
            Showing {filteredRides.length} of {rides.length} rides
          </p>

          {/* Ride Records */}

          <div className="grid gap-5 xl:grid-cols-2">

            {filteredRides.map((ride) => (

              <div
                key={ride.id}
                className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 transition-shadow hover:shadow-md"
              >

                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-3">

                    <div className="rounded-lg bg-gray-100 p-3">
                      <Car size={22} />
                    </div>

                    <div>
                      <h2 className="font-semibold">
                        {ride.id}
                      </h2>

                      <p className="text-sm text-gray-500">
                        {ride.date}
                      </p>
                    </div>

                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs ${
                      ride.status === "Completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {ride.status}
                  </span>

                </div>

                {/* Customer and Driver */}

                <div className="grid grid-cols-2 gap-4">

                  <Info
                    label="Customer"
                    value={ride.customerName}
                  />

                  <Info
                    label="Driver"
                    value={ride.driverName}
                  />

                </div>

                {/* Route Information */}

                <div className="space-y-4 rounded-lg bg-gray-50 p-4">

                  <div className="flex items-center gap-3">

                    <MapPin
                      size={18}
                      className="text-green-600"
                    />

                    <span className="text-sm">
                      {ride.pickup}
                    </span>

                  </div>

                  <div className="ml-2 h-5 border-l border-dashed border-gray-400" />

                  <div className="flex items-center gap-3">

                    <MapPin
                      size={18}
                      className="text-red-600"
                    />

                    <span className="text-sm">
                      {ride.destination}
                    </span>

                  </div>

                </div>

                {/* Fare Information */}

                <div className="grid grid-cols-3 gap-3">

                  <Info
                    label="Distance"
                    value={`${ride.distance} km`}
                  />

                  <Info
                    label="Estimated Fare"
                    value={`₹${ride.estimatedFare}`}
                  />

                  <Info
                    label="Actual Fare"
                    value={`₹${ride.actualFare}`}
                  />

                </div>

                {/* Fare Difference */}

                {ride.status === "Completed" &&
                  ride.actualFare > ride.estimatedFare && (

                  <div className="flex items-center gap-2 rounded-lg bg-orange-50 p-3 text-sm text-orange-700">

                    <AlertCircle size={18} />

                    Fare difference: ₹
                    {(ride.actualFare - ride.estimatedFare).toFixed(2)}

                  </div>

                )}

                {/* Cancellation Information */}

                {ride.cancelledBy && (

                  <p className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-700">

                    Cancelled by: {ride.cancelledBy}

                  </p>

                )}

              </div>

            ))}

          </div>

          {/* Empty State */}

          {filteredRides.length === 0 && (

            <div className="rounded-xl border bg-white p-12 text-center text-gray-500">

              <Car
                size={40}
                className="mx-auto mb-4 text-gray-400"
              />

              <p>No ride records found.</p>

              <button
                onClick={() => {
                  setSearch("");
                  setStatus("All");
                }}
                className="mt-4 text-sm font-medium text-blue-600"
              >
                Clear Filters
              </button>

            </div>

          )}

        </>
      )}

    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold">
        {value}
      </p>
    </div>
  );
}
