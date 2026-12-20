
import type { Dispute } from "../types/dispute";
import { disputes as mockDisputes } from "../data/disputes";
import { addAuditLog } from "./auditService";

const STORAGE_KEY = "rideresolve_disputes";

export function getDisputes(): Dispute[] {
  const storedData = localStorage.getItem(STORAGE_KEY);

  if (storedData) {
    return JSON.parse(storedData);
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(mockDisputes)
  );

  return mockDisputes;
}

export function getDisputeById(id: string) {
  return getDisputes().find(
    (dispute) => dispute.id === id
  );
}

export function createDispute(
  data: Omit<Dispute, "id" | "createdAt" | "status">
): Dispute {

  const existingDisputes = getDisputes();

  const newDispute: Dispute = {
    ...data,
    id: `DSP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    status: "Pending",
    createdAt: new Date().toISOString().split("T")[0],
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([newDispute, ...existingDisputes])
  );

  addAuditLog(
    "DISPUTE_CREATED",
    newDispute.id,
    `Created dispute for ${newDispute.customerName}`
  );

  return newDispute;
}

export function updateDispute(
  id: string,
  updates: Partial<Pick<Dispute, "status" | "priority">>
) {

  const disputes = getDisputes();

  const existing = disputes.find(
    (dispute) => dispute.id === id
  );

  if (!existing) {
    return undefined;
  }

  const updatedDisputes = disputes.map((dispute) =>
    dispute.id === id
      ? { ...dispute, ...updates }
      : dispute
  );

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedDisputes)
  );

  if (
    updates.status &&
    existing.status !== updates.status
  ) {
    addAuditLog(
      "STATUS_UPDATED",
      id,
      `Status changed from ${existing.status} to ${updates.status}`
    );
  }

  return updatedDisputes.find(
    (dispute) => dispute.id === id
  );
}
