"use client";

import { Store } from "lucide-react";
import type { PharmacyAvailability } from "@/types/domain";
import { useLang, useT } from "@/i18n";
import { medicineMessages } from "@/i18n/messages/medicines";
import { commonMessages } from "@/i18n/messages/common";
import { formatTaka } from "@/lib/cn";
import { toBnDigits } from "@/lib/time";
import { Button, IconBox, StockChip, UpdatedAt, VerifiedBadge } from "@/components/ui";

export const isInStock = (status: PharmacyAvailability["status"]) => status === "in_stock_confirmed" || status === "reported_in_stock";

/** One pharmacy in the availability list: stock + last update + action. */
export function PharmacyRow({ row, onRequest }: { row: PharmacyAvailability; onRequest: (row: PharmacyAvailability) => void }) {
  const t = useT(medicineMessages);
  const tc = useT(commonMessages);
  const lang = useLang();
  const { pharmacy, status, price, updatedAt } = row;
  const km = lang === "bn" ? toBnDigits(pharmacy.distanceKm) : pharmacy.distanceKm;

  return (
    <li className="flex flex-col gap-3 border-b border-border px-4 py-3.5 last:border-0 sm:flex-row sm:items-center lg:px-5">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <IconBox icon={Store} tone="neutral" size="sm" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 font-medium">
            <span className="truncate">{pharmacy.name}</span>
            <VerifiedBadge status={pharmacy.verificationStatus} compact />
          </p>
          <p className="text-xs text-text-muted">
            {tc("kmAway", { km })}
            {pharmacy.openHours ? ` · ${pharmacy.openHours}` : ""}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <StockChip status={status} />
            <UpdatedAt date={updatedAt} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
        <span className="font-semibold">{price ? formatTaka(price) : t("noPrice")}</span>
        {isInStock(status) ? (
          <Button size="sm" onClick={() => onRequest(row)}>{t("request")}</Button>
        ) : status === "unknown" ? (
          <Button size="sm" variant="outline" onClick={() => onRequest(row)}>{t("askAvailability")}</Button>
        ) : (
          <Button size="sm" variant="outline" disabled>{t("outOfStock")}</Button>
        )}
      </div>
    </li>
  );
}
