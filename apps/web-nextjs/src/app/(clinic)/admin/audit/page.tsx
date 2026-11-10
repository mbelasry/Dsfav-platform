import { AuditLogPage, type AuditViewRow } from "@/features/admin/admin-pages";
import { getAuditEvents } from "@/features/admin/data/admin-api";

export default async function AdminAuditRoute() {
  let rows: AuditViewRow[] = [];
  let nextCursor: string | null = null;
  let unavailable = false;
  try {
    const page = await getAuditEvents({ limit: 50 });
    rows = page.items;
    nextCursor = page.nextCursor ?? null;
  } catch {
    unavailable = true;
  }
  return <AuditLogPage rows={rows} nextCursor={nextCursor} unavailable={unavailable} />;
}
