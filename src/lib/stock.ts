import type { InventoryReport, StockStatus } from "@/types/domain";
import { hoursSince } from "@/lib/time";

/** A pharmacy report older than this is "reported", never "confirmed". */
export const STALE_AFTER_HOURS = 24;

/**
 * Blueprint 4.2 / 16: stale data must never be labelled confirmed.
 * This is the only place that decides the stock label.
 */
export function deriveStockStatus(report: InventoryReport | undefined): StockStatus {
  if (!report) return "unknown";
  if (report.reportedStatus === "out_of_stock") return "out_of_stock";
  return hoursSince(report.updatedAt) <= STALE_AFTER_HOURS ? "in_stock_confirmed" : "reported_in_stock";
}
