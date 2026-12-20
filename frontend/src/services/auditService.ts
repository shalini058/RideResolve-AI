
import type {
  AuditLog,
  AuditAction,
} from "../types/audit";

const STORAGE_KEY = "rideresolve_audit_logs";

export function getAuditLogs(): AuditLog[] {
  const stored = localStorage.getItem(STORAGE_KEY);

  return stored ? JSON.parse(stored) : [];
}

export function addAuditLog(
  action: AuditAction,
  entityId: string,
  description: string
): AuditLog {

  const logs = getAuditLogs();

  const newLog: AuditLog = {
    id: crypto.randomUUID(),
    action,
    entityId,
    description,
    performedBy: "Support Admin (Demo)",
    timestamp: new Date().toISOString(),
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([newLog, ...logs])
  );

  return newLog;
}
