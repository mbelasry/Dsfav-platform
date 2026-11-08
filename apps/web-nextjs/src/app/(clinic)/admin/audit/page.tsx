import { AuditLogPage, type AuditViewRow } from "@/features/admin/admin-pages";
import { getAuditEvents } from "@/features/admin/data/admin-api";

export default async function AdminAuditRoute() {
  let rows: AuditViewRow[] = [];
  let unavailable = false;
  try {
    rows = await getAuditEvents();
  } catch {
    unavailable = true;
  }
  return <AuditLogPage rows={rows} unavailable={unavailable} />;
}
