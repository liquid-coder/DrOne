"use client";

import { BadgeCheck, Clock } from "lucide-react";
import type { StockStatus, VerificationStatus } from "@/types/domain";
import { useLang, useT } from "@/i18n";
import { commonMessages } from "@/i18n/messages/common";
import { timeAgo } from "@/lib/time";
import { Chip, type Tone } from "./surface";

const stockTone: Record<StockStatus, Tone> = {
  in_stock_confirmed: "success",
  reported_in_stock: "warning",
  out_of_stock: "danger",
  unknown: "neutral",
};

/** Stock label — always use this, never a custom string (blueprint 4.2). */
export function StockChip({ status }: { status: StockStatus }) {
  const t = useT(commonMessages);
  return <Chip tone={stockTone[status]}>{t(`stock_${status}`)}</Chip>;
}

const requestTone: Record<string, Tone> = {
  pending: "warning",
  submitted: "warning",
  confirmed: "success",
  facility_responded: "success",
  fulfilled: "success",
  completed: "success",
  verified: "success",
  declined: "danger",
  rejected: "danger",
  cancelled: "neutral",
  expired: "neutral",
  rescheduled: "info",
};

type StatusKey =
  | "pending" | "confirmed" | "declined" | "expired" | "submitted" | "facility_responded"
  | "fulfilled" | "cancelled" | "rescheduled" | "completed" | "verified" | "rejected";

/** Request / appointment / verification status chip. */
export function StatusChip({ status }: { status: StatusKey }) {
  const t = useT(commonMessages);
  return <Chip tone={requestTone[status] ?? "neutral"}>{t(`status_${status}`)}</Chip>;
}

/** Green tick + "Verified", or a muted "Verification pending" label. */
export function VerifiedBadge({ status, compact }: { status: VerificationStatus; compact?: boolean }) {
  const t = useT(commonMessages);
  if (status === "verified") {
    return compact ? (
      <BadgeCheck className="size-4 shrink-0 text-success" aria-label={t("verified")} />
    ) : (
      <Chip tone="success">{t("verified")}</Chip>
    );
  }
  return <Chip tone="neutral">{t("pendingVerification")}</Chip>;
}

/** "🕒 25 min ago" — shown next to every availability value. */
export function UpdatedAt({ date }: { date?: string }) {
  const t = useT(commonMessages);
  const lang = useLang();
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
      <Clock className="size-3" aria-hidden />
      {date ? timeAgo(date, lang) : t("noRecentReport")}
    </span>
  );
}
