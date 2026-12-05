"use client";

import { useState } from "react";
import { Droplet, Hospital, Info, Pill, Stethoscope, type LucideIcon } from "lucide-react";
import type { ProviderType, VerificationApplication, VerificationStatus } from "@/types/domain";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { adminMessages } from "@/i18n/messages/admin";
import { useAsync } from "@/lib/use-async";
import { timeAgo, toBnDigits } from "@/lib/time";
import { cn } from "@/lib/cn";
import {
  Card,
  Chip,
  EmptyState,
  ErrorState,
  IconBox,
  LoadingList,
  Modal,
  Notice,
  Segmented,
  StatusChip,
} from "@/components/ui";
import { ApplicationDetail } from "./application-detail";

const TYPE_ICON: Record<ProviderType, LucideIcon> = {
  doctor: Stethoscope,
  pharmacy: Pill,
  blood_facility: Droplet,
  hospital: Hospital,
};
const STATUSES: VerificationStatus[] = ["pending", "verified", "rejected"];

/** Figma 10 · Admin verification queue with evidence checklist. */
export function AdminConsole() {
  const t = useT(adminMessages);
  const lang = useLang();
  const { data, loading, error, reload } = useAsync(() => services.admin.listApplications(), []);
  const [tab, setTab] = useState<VerificationStatus>("pending");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const count = (s: VerificationStatus) => (data ?? []).filter((a) => a.status === s).length;
  const list = (data ?? [])
    .filter((a) => a.status === tab)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const selected = data?.find((a) => a.id === selectedId) ?? null;

  const detail = selected && (
    <ApplicationDetail
      key={`${selected.id}-${selected.status}`}
      app={selected}
      onDecided={reload}
    />
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone="info">{t("adminChip")}</Chip>
      </div>
      <Notice tone="neutral" icon={Info}>
        {t("demoNote")}
      </Notice>

      <div className="grid grid-cols-3 gap-3">
        {STATUSES.map((s) => (
          <Card key={s} className="flex flex-col gap-1 p-3.5 lg:p-4">
            <p className="text-xs text-text-muted">{t(`stat_${s}`)}</p>
            <p
              className={cn(
                "text-2xl font-bold",
                s === "pending" && count(s) > 0 && "text-primary",
              )}
            >
              {data ? (lang === "bn" ? toBnDigits(count(s)) : count(s)) : "…"}
            </p>
          </Card>
        ))}
      </div>

      <div className="max-w-md">
        <Segmented
          label={t("tabsLabel")}
          value={tab}
          onChange={setTab}
          options={STATUSES.map((s) => ({ value: s, label: t(`stat_${s}`) }))}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section>
          {loading && !data ? (
            <LoadingList />
          ) : error || !data ? (
            <ErrorState onRetry={reload} />
          ) : list.length === 0 ? (
            <EmptyState title={t("empty")} />
          ) : (
            <ul className="flex flex-col gap-3">
              {list.map((a) => (
                <ApplicationItem
                  key={a.id}
                  app={a}
                  active={a.id === selectedId}
                  onSelect={() => setSelectedId(a.id)}
                />
              ))}
            </ul>
          )}
        </section>

        {/* Desktop: detail beside the list. Mobile: detail in a bottom sheet. */}
        <Card className="hidden lg:block">
          {detail || <p className="text-sm text-text-muted">{t("pickOne")}</p>}
        </Card>
        <div className="lg:hidden">
          <Modal
            open={selected !== null}
            onClose={() => setSelectedId(null)}
            title={t("reviewTitle")}
          >
            {detail}
          </Modal>
        </div>
      </div>
    </div>
  );
}

function ApplicationItem({
  app,
  active,
  onSelect,
}: {
  app: VerificationApplication;
  active: boolean;
  onSelect: () => void;
}) {
  const t = useT(adminMessages);
  const lang = useLang();
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className={cn(
          "flex w-full items-center gap-3 rounded-card border bg-surface p-4 text-left " +
            "hover:bg-muted-bg",
          active ? "border-primary" : "border-border",
        )}
      >
        <IconBox icon={TYPE_ICON[app.providerType]} tone="primary" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{app.providerName}</span>
          <span className="block truncate text-xs text-text-muted">{app.summary}</span>
          <span className="block text-xs text-text-muted">
            {t("submitted", { time: timeAgo(app.submittedAt, lang) })}
          </span>
        </span>
        <StatusChip status={app.status} />
      </button>
    </li>
  );
}
