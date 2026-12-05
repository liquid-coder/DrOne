"use client";

import { FileText, History } from "lucide-react";
import type { HealthRecord } from "@/types/domain";
import { useLang, useT } from "@/i18n";
import { recordMessages } from "@/i18n/messages/records";
import { formatDate, toBnDigits } from "@/lib/time";
import { cn } from "@/lib/cn";
import { Chip } from "@/components/ui";

const formatSize = (bytes: number) =>
  bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`;

interface Props {
  record: HealthRecord;
  sharedCount: number;
  selected: boolean;
  onToggle: () => void;
  onShowLog: () => void;
}

export function RecordRow({ record, sharedCount, selected, onToggle, onShowLog }: Props) {
  const t = useT(recordMessages);
  const lang = useLang();
  const details = [
    t(`type_${record.type}`),
    record.provider,
    formatDate(record.documentDate, lang),
    formatSize(record.sizeBytes),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li
      className={cn(
        "flex items-center gap-3 border-b border-border px-4 py-3 last:border-0 lg:px-5",
        selected && "bg-primary-tint",
      )}
    >
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggle}
        aria-label={t("select", { title: record.title })}
        className="size-5 shrink-0 accent-primary"
      />
      <FileText className="size-6 shrink-0 text-primary" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{record.title}</p>
        <p className="truncate text-xs text-text-muted">{details}</p>
      </div>
      {sharedCount > 0 ? (
        <Chip tone="info">
          {t("sharedWith", { n: lang === "bn" ? toBnDigits(sharedCount) : sharedCount })}
        </Chip>
      ) : (
        <Chip tone="neutral">{t("private")}</Chip>
      )}
      <button
        type="button"
        onClick={onShowLog}
        aria-label={t("accessLog")}
        title={t("accessLog")}
        className="rounded-full p-2 text-text-muted hover:bg-muted-bg"
      >
        <History className="size-5" aria-hidden />
      </button>
    </li>
  );
}
