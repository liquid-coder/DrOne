"use client";

import { Building2 } from "lucide-react";
import { services } from "@/services";
import { cn } from "@/lib/cn";
import { useLang, useT } from "@/i18n";
import { bloodMessages } from "@/i18n/messages/blood";
import { useAsync } from "@/lib/use-async";
import { timeAgo } from "@/lib/time";
import { Card, ErrorState, IconBox, LoadingList, StatusChip, VerifiedBadge } from "@/components/ui";
import { useNumber } from "./blood-form";

/** The user's blood requests, newest first. Click one to open its status. */
export function MyBloodRequests({
  refreshKey,
  onOpen,
}: {
  refreshKey: number;
  onOpen: (id: string) => void;
}) {
  const t = useT(bloodMessages);
  const lang = useLang();
  const num = useNumber();
  const { data, loading, error, reload } = useAsync(
    async () =>
      (await services.blood.listMyRequests()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      ),
    [refreshKey],
  );

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-semibold">{t("myRequests")}</h2>
      {loading && !data ? (
        <LoadingList rows={2} />
      ) : error || !data ? (
        <ErrorState onRetry={reload} />
      ) : data.length === 0 ? (
        <p className="text-sm text-text-muted">{t("noRequests")}</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {data.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => onOpen(r.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-control p-2 text-left",
                  "hover:bg-muted-bg",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-control",
                    "bg-blood-soft font-bold text-blood",
                  )}
                >
                  {r.bloodGroup}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{r.hospital}</span>
                  <span className="block text-xs text-text-muted">
                    {t("unitsValue", { n: num(r.units) })} · {timeAgo(r.createdAt, lang)}
                  </span>
                </span>
                <StatusChip status={r.status} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function BloodFacilities() {
  const t = useT(bloodMessages);
  const { data, loading, error, reload } = useAsync(
    () => services.facilities.listBloodFacilities(),
    [],
  );

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-semibold">{t("facilities")}</h2>
      {loading ? (
        <LoadingList rows={2} />
      ) : error || !data ? (
        <ErrorState onRetry={reload} />
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((f) => (
            <li key={f.id} className="flex items-center gap-3">
              <IconBox icon={Building2} tone="blood" size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{f.name}</span>
                <span className="block text-xs text-text-muted">{f.area}</span>
              </span>
              <VerifiedBadge status={f.verificationStatus} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
