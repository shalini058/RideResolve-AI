
import { rides } from "../data/rides";
import { payments } from "../data/payments";

export function getRides() {
  return rides;
}

export function getRideById(rideId: string) {
  return rides.find((ride) => ride.id === rideId);
}

export function getPaymentsByRideId(rideId: string) {
  return payments.filter(
    (payment) => payment.rideId === rideId
  );
}

export function investigateRide(rideId: string) {
  const ride = getRideById(rideId);

  if (!ride) {
    return null;
  }

  const transactions = getPaymentsByRideId(rideId);

  const successfulPayments = transactions.filter(
    (payment) => payment.status === "Success"
  );

  const totalPaid = successfulPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const fareDifference = Math.max(
    0,
    ride.actualFare - ride.estimatedFare
  );

  const excessPayment = Math.max(
    0,
    totalPaid - ride.actualFare
  );

  const possibleDuplicatePayment =
    successfulPayments.length > 1 &&
    excessPayment > 0;

  return {
    ride,
    transactions,
    totalPaid,
    fareDifference,
    excessPayment,
    possibleDuplicatePayment,
  };
}
