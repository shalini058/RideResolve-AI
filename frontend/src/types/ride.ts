
export interface Ride {
  id: string;
  customerName: string;
  driverName: string;
  pickup: string;
  destination: string;
  distance: number;
  estimatedFare: number;
  actualFare: number;
  status: "Completed" | "Cancelled";
  cancelledBy?: "Driver" | "Customer";
  date: string;
}

export interface Payment {
  id: string;
  rideId: string;
  amount: number;
  method: "UPI" | "Card" | "Wallet" | "Cash";
  status: "Success" | "Failed" | "Refunded";
  transactionId: string;
}
