
export type DisputeStatus =
  | "Pending"
  | "In Progress"
  | "Resolved"
  | "Rejected";

export type Priority =
  | "Low"
  | "Medium"
  | "High"
  | "Critical";

export type DisputeCategory =
  | "Incorrect Fare"
  | "Cancellation"
  | "Payment Failure"
  | "Driver Behavior"
  | "Other";

export interface Dispute {
  id: string;
  rideId: string;
  customerName: string;
  category: DisputeCategory;
  description: string;
  priority: Priority;
  status: DisputeStatus;
  amount: number;
  createdAt: string;
}
