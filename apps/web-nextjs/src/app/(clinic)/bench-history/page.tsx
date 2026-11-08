import { BenchHistoryPage, type BenchHistoryRow } from "@/features/bench-history/bench-history-page";
import { getBenchHistory } from "@/features/bench-history/data/bench-history-api";

export default async function BenchHistoryRoute() {
  let rows: BenchHistoryRow[] = [];
  let unavailable = false;
  try {
    rows = await getBenchHistory();
  } catch {
    unavailable = true;
  }
  return <BenchHistoryPage rows={rows} unavailable={unavailable} />;
}
