"use client";

import { useState } from "react";
import { Info, Lock, Store } from "lucide-react";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { providerMessages } from "@/i18n/messages/provider";
import { useAsync } from "@/lib/use-async";
import { timeAgo, toBnDigits } from "@/lib/time";
import { Card, Chip, EmptyState, ErrorState, IconBox, LoadingList, Notice, Segmented, VerifiedBadge } from "@/components/ui";
import { RequestCard, type ConsoleRequest } from "./request-card";
import { StockRow, type InventoryRow } from "./stock-editor";

/** Demo: the console acts as staff of Shasthya Pharmacy (Mirpur 10). */
const PHARMACY_ID = "ph-1";
type Tab = "requests" | "inventory";

async function loadRequests(): Promise<ConsoleRequest[]> {
  const requests = await services.medicines.listPharmacyRequests(PHARMACY_ID);
  const rows = await Promise.all(
    requests.map(async (r) => {
      const m = await services.medicines.getById(r.medicineId);
      return { ...r, medicineName: m ? `${m.brandName} ${m.strength}` : r.medicineId };
    }),
  );
  // Pending first, newest first within each group.
  return rows.sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending") || b.requestedAt.localeCompare(a.requestedAt));
}

async function loadInventory(): Promise<InventoryRow[]> {
  const catalogue = await services.medicines.list();
  return Promise.all(
    catalogue.map(async (medicine) => {
      const mine = (await services.medicines.getAvailability(medicine.id)).find((a) => a.pharmacy.id === PHARMACY_ID);
      return { medicine, status: mine?.status ?? "unknown", price: mine?.price, updatedAt: mine?.updatedAt };
    }),
  );
}

const isToday = (iso?: string) => !!iso && new Date(iso).toDateString() === new Date().toDateString();

/** Figma 09 · Pharmacy console: confirm / decline requests and keep stock current. */
export function PharmacyConsole() {
  const t = useT(providerMessages);
  const lang = useLang();
  const [tab, setTab] = useState<Tab>("requests");
  const pharmacy = useAsync(() => services.facilities.getProvider(PHARMACY_ID), []);
  const requests = useAsync(loadRequests, []);
  const inventory = useAsync(loadInventory, []);

  const decide = async (id: string, decision: "confirmed" | "declined", note?: string) => {
    await services.medicines.respondToRequest(id, decision, note);
    requests.reload();
  };

  const saveStock = async (medicineId: string, inStock: boolean, price?: number) => {
    await services.medicines.updateStock({ pharmacyId: PHARMACY_ID, medicineId, inStock, price });
    inventory.reload();
  };

  const num = (n: number) => (lang === "bn" ? toBnDigits(n) : String(n));
  const pendingCount = requests.data?.filter((r) => r.status === "pending").length ?? 0;
  const confirmedToday = requests.data?.filter((r) => r.status === "confirmed" && isToday(r.respondedAt)).length ?? 0;
  const lastUpdate = inventory.data?.map((r) => r.updatedAt).filter(Boolean).sort().at(-1);

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <IconBox icon={Store} tone="primary" size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">{pharmacy.data?.name ?? "…"}</h2>
          <p className="text-sm text-text-muted">{pharmacy.data?.address}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip tone="info">{t("staffChip")}</Chip>
          {pharmacy.data && <VerifiedBadge status={pharmacy.data.verificationStatus} />}
        </div>
      </Card>
      <Notice tone="neutral" icon={Info}>{t("demoWorkspace")}</Notice>

      <div className="grid grid-cols-3 gap-3">
        <Stat label={t("statNew")} value={requests.data ? num(pendingCount) : "…"} highlight={pendingCount > 0} />
        <Stat label={t("statConfirmedToday")} value={requests.data ? num(confirmedToday) : "…"} />
        <Stat label={t("statLastUpdate")} value={inventory.data ? (lastUpdate ? timeAgo(lastUpdate, lang) : t("never")) : "…"} small />
      </div>

      <div className="max-w-sm">
        <Segmented label={t("tabsLabel")} value={tab} onChange={setTab} options={(["requests", "inventory"] as const).map((v) => ({ value: v, label: t(`tab_${v}`) }))} />
      </div>

      {tab === "requests" ? (
        <section className="flex flex-col gap-3">
          <Notice tone="info" icon={Lock}>{t("privacyNote")}</Notice>
          {requests.loading ? (
            <LoadingList />
          ) : requests.error || !requests.data ? (
            <ErrorState onRetry={requests.reload} />
          ) : requests.data.length === 0 ? (
            <EmptyState title={t("noRequests")} />
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {requests.data.map((r) => (
                <RequestCard key={`${r.id}-${r.status}`} request={r} onDecide={decide} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="flex flex-col gap-3">
          <Notice tone="info" icon={Info}>{t("inventoryHint")}</Notice>
          {inventory.loading ? (
            <LoadingList />
          ) : inventory.error || !inventory.data ? (
            <ErrorState onRetry={inventory.reload} />
          ) : (
            inventory.data.map((row) => <StockRow key={`${row.medicine.id}-${row.updatedAt ?? "none"}`} row={row} onSave={saveStock} />)
          )}
        </section>
      )}
    </div>
  );
}

function Stat({ label, value, highlight, small }: { label: string; value: string; highlight?: boolean; small?: boolean }) {
  return (
    <Card className="flex flex-col gap-1 p-3.5 lg:p-4">
      <p className="text-[11px] text-text-muted lg:text-xs">{label}</p>
      <p className={small ? "text-sm font-semibold" : highlight ? "text-2xl font-bold text-primary" : "text-2xl font-bold"}>{value}</p>
    </Card>
  );
}
