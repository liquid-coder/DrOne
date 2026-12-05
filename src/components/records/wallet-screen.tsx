"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import type { HealthRecord, RecordType, ShareGrant } from "@/types/domain";
import { services } from "@/services";
import { useT } from "@/i18n";
import { recordMessages } from "@/i18n/messages/records";
import { useAsync } from "@/lib/use-async";
import { Card, EmptyState, ErrorState, FilterPills, LoadingList } from "@/components/ui";
import { RECORD_TYPES, UploadCard } from "./upload-card";
import { RecordRow } from "./record-row";
import { ActiveShares, SharePanel } from "./share-panel";
import { AccessLogModal } from "./access-log-modal";

type Filter = RecordType | "all";

const activeShares = (shares: ShareGrant[]) =>
  shares.filter((s) => !s.revokedAt && new Date(s.expiresAt) > new Date());

async function loadWallet() {
  const [records, shares] = await Promise.all([
    services.records.list(),
    services.records.listShares(),
  ]);
  return {
    records: records.sort((a, b) => b.documentDate.localeCompare(a.documentDate)),
    shares: activeShares(shares),
  };
}

/** Figma 08 · Health Wallet: private records, consent-based sharing, access log. */
export function WalletScreen() {
  const t = useT(recordMessages);
  const { data, loading, error, reload } = useAsync(loadWallet, []);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [logRecord, setLogRecord] = useState<HealthRecord | null>(null);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const records = (data?.records ?? []).filter((r) => filter === "all" || r.type === filter);
  const sharedCount = (id: string) =>
    (data?.shares ?? []).filter((s) => s.recordIds.includes(id)).length;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
      <div className="flex min-w-0 flex-col gap-4">
        <p className="flex items-center gap-2 text-sm text-text-muted">
          <Lock className="size-4 text-primary" aria-hidden /> {t("privateNote")}
        </p>
        <UploadCard onUploaded={reload} />
        <FilterPills
          label={t("filterLabel")}
          value={filter}
          onChange={setFilter}
          options={(["all", ...RECORD_TYPES] as const).map((f) => ({
            value: f,
            label: f === "all" ? t("all") : t(`type_${f}`),
          }))}
        />

        {loading && !data ? (
          <LoadingList />
        ) : error || !data ? (
          <ErrorState onRetry={reload} />
        ) : records.length === 0 ? (
          <EmptyState title={t("emptyTitle")} description={t("emptyBody")} />
        ) : (
          <Card className="p-0 lg:p-0">
            <ul>
              {records.map((r) => (
                <RecordRow
                  key={r.id}
                  record={r}
                  sharedCount={sharedCount(r.id)}
                  selected={selected.includes(r.id)}
                  onToggle={() => toggle(r.id)}
                  onShowLog={() => setLogRecord(r)}
                />
              ))}
            </ul>
          </Card>
        )}
      </div>

      <aside className="flex flex-col gap-5">
        <SharePanel
          selectedIds={selected}
          onClear={() => setSelected([])}
          onShared={() => {
            setSelected([]);
            reload();
          }}
        />
        {data && <ActiveShares shares={data.shares} onRevoked={reload} />}
      </aside>

      <AccessLogModal record={logRecord} onClose={() => setLogRecord(null)} />
    </div>
  );
}
