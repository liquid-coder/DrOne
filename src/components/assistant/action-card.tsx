"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Droplet, FolderHeart, Pill, Stethoscope, type LucideIcon } from "lucide-react";
import type { ProposedAction } from "@/types/domain";
import { useT } from "@/i18n";
import { assistantMessages } from "@/i18n/messages/assistant";
import { Button, IconBox } from "@/components/ui";

const ACTION_ICON: Record<ProposedAction["type"], LucideIcon> = {
  search_doctors: Stethoscope,
  search_pharmacies: Pill,
  open_blood_request: Droplet,
  open_records: FolderHeart,
};

/**
 * Confirm-before-action (blueprint safety rule): the assistant only proposes;
 * nothing happens until the user presses Confirm.
 */
export function ActionCard({ action }: { action: ProposedAction }) {
  const t = useT(assistantMessages);
  const router = useRouter();
  const [cancelled, setCancelled] = useState(false);

  if (cancelled) return <p className="text-xs text-text-muted">{t("cancelled")}</p>;

  return (
    <div className="flex flex-col gap-3 rounded-control border border-primary-soft bg-primary-tint p-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">{t("proposedAction")}</p>
      <div className="flex items-center gap-3">
        <IconBox icon={ACTION_ICON[action.type]} tone="primary" size="sm" />
        <p className="flex-1 text-sm font-medium">{action.label}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" icon={<Check className="size-4" aria-hidden />} onClick={() => router.push(action.href)}>
          {t("confirm")}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setCancelled(true)}>
          {t("cancel")}
        </Button>
        <span className="text-[11px] text-text-muted">{t("confirmHint")}</span>
      </div>
    </div>
  );
}
