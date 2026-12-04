"use client";

import { Pill } from "lucide-react";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { medicineMessages } from "@/i18n/messages/medicines";
import { useAsync } from "@/lib/use-async";
import { timeAgo } from "@/lib/time";
import { Card, ErrorState, IconBox, LoadingList, StatusChip } from "@/components/ui";

async function loadRequests() {
  const requests = await services.medicines.listMyRequests();
  const rows = await Promise.all(
    requests.map(async (r) => {
      const [medicine, pharmacy] = await Promise.all([services.medicines.getById(r.medicineId), services.facilities.getProvider(r.pharmacyId)]);
      return { ...r, medicineName: medicine ? `${medicine.brandName} ${medicine.strength}` : "", pharmacyName: pharmacy?.name ?? "" };
    }),
  );
  return rows.sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
}

/** The user's medicine requests. `refreshKey` changes after a new request is sent. */
export function MyRequests({ refreshKey }: { refreshKey: number }) {
  const t = useT(medicineMessages);
  const lang = useLang();
  const { data, loading, error, reload } = useAsync(loadRequests, [refreshKey]);

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-semibold">{t("myRequests")}</h2>
      {loading ? (
        <LoadingList rows={2} />
      ) : error || !data ? (
        <ErrorState onRetry={reload} />
      ) : data.length === 0 ? (
        <p className="text-sm text-text-muted">{t("noRequests")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((r) => (
            <li key={r.id} className="flex items-center gap-3">
              <IconBox icon={Pill} tone="neutral" size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.medicineName} · {r.quantity}</p>
                <p className="truncate text-xs text-text-muted">{r.pharmacyName} · {timeAgo(r.requestedAt, lang)}</p>
                {r.note && <p className="text-xs text-text-muted">“{r.note}”</p>}
              </div>
              <StatusChip status={r.status} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
