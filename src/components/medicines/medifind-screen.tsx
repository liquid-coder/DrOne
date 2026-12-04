"use client";

import { useEffect, useMemo, useState } from "react";
import { Info, Pill } from "lucide-react";
import type { Medicine, PharmacyAvailability } from "@/types/domain";
import { services } from "@/services";
import { useT } from "@/i18n";
import { medicineMessages } from "@/i18n/messages/medicines";
import { useAsync } from "@/lib/use-async";
import { Card, EmptyState, ErrorState, FilterPills, IconBox, LoadingList, SearchInput, SectionHeader } from "@/components/ui";
import { MedicineMatchCard, MedicineOption } from "./medicine-match-card";
import { PharmacyRow, isInStock } from "./pharmacy-row";
import { RequestModal } from "./request-modal";
import { MyRequests } from "./my-requests";

type Filter = "nearest" | "in_stock" | "price";
const POPULAR = ["Napa", "Seclo", "Monas", "Fexo"];

/** Figma 05 · MediFind: search → pick medicine → nearby availability → request. */
export function MediFindScreen() {
  const t = useT(medicineMessages);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const search = useAsync(() => services.medicines.search(debounced), [debounced]);
  const results = search.data ?? [];
  // Exactly one match is auto-selected; otherwise the user must choose (Journey B).
  const selected = results.length === 1 ? results[0] : results.find((m) => m.id === pickedId);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
      <div className="flex min-w-0 flex-col gap-4">
        <SearchInput value={query} onChange={setQuery} label={t("searchLabel")} placeholder={t("searchPlaceholder")} />

        {!debounced ? (
          <StartState onPick={setQuery} />
        ) : search.loading ? (
          <LoadingList rows={2} />
        ) : search.error ? (
          <ErrorState onRetry={search.reload} />
        ) : results.length === 0 ? (
          <EmptyState title={t("noMatchTitle")} description={t("noMatchBody")} />
        ) : selected ? (
          <>
            <MedicineMatchCard medicine={selected} onChange={results.length > 1 ? () => setPickedId(null) : undefined} />
            <Availability medicine={selected} onSent={() => setRefreshKey((k) => k + 1)} />
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">{t("pickOne")}</p>
            {results.map((m) => (
              <MedicineOption key={m.id} medicine={m} onPick={() => setPickedId(m.id)} />
            ))}
          </div>
        )}
      </div>

      <aside className="flex flex-col gap-5">
        <MyRequests refreshKey={refreshKey} />
        <HowStockWorks />
      </aside>
    </div>
  );
}

function StartState({ onPick }: { onPick: (q: string) => void }) {
  const t = useT(medicineMessages);
  return (
    <Card className="flex flex-col items-center gap-3 py-8 text-center">
      <IconBox icon={Pill} tone="primary" size="lg" />
      <h2 className="text-lg font-semibold">{t("startTitle")}</h2>
      <p className="max-w-md text-sm text-text-muted">{t("startBody")}</p>
      <p className="mt-2 text-xs text-text-muted">{t("popular")}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {POPULAR.map((name) => (
          <button key={name} type="button" onClick={() => onPick(name)} className="rounded-full border border-primary-soft px-3.5 py-1.5 text-sm text-primary hover:bg-primary-tint">
            {name}
          </button>
        ))}
      </div>
    </Card>
  );
}

function Availability({ medicine, onSent }: { medicine: Medicine; onSent: () => void }) {
  const t = useT(medicineMessages);
  const [filter, setFilter] = useState<Filter>("nearest");
  const [target, setTarget] = useState<PharmacyAvailability | null>(null);
  const { data, loading, error, reload } = useAsync(() => services.medicines.getAvailability(medicine.id), [medicine.id]);

  const rows = useMemo(() => {
    const list = data ?? [];
    if (filter === "in_stock") return list.filter((r) => isInStock(r.status));
    // Lowest price first; pharmacies without a price go last.
    if (filter === "price") return [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    return list; // service already returns nearest first
  }, [data, filter]);

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title={t("nearbyPharmacies")} />
      <FilterPills
        label={t("filterLabel")}
        value={filter}
        onChange={setFilter}
        options={(["nearest", "in_stock", "price"] as const).map((f) => ({ value: f, label: t(`filter_${f}`) }))}
      />
      {loading ? (
        <LoadingList />
      ) : error ? (
        <ErrorState onRetry={reload} />
      ) : rows.length === 0 ? (
        <EmptyState title={t("noPharmacies")} />
      ) : (
        <Card className="p-0 lg:p-0">
          <ul>
            {rows.map((row) => (
              <PharmacyRow key={row.pharmacy.id} row={row} onRequest={setTarget} />
            ))}
          </ul>
        </Card>
      )}
      <RequestModal medicine={medicine} target={target} onClose={() => setTarget(null)} onSent={onSent} />
    </section>
  );
}

function HowStockWorks() {
  const t = useT(medicineMessages);
  return (
    <Card className="flex flex-col gap-2.5">
      <h2 className="flex items-center gap-2 font-semibold">
        <Info className="size-5 text-info" aria-hidden /> {t("howTitle")}
      </h2>
      {[t("how1"), t("how2"), t("how3")].map((line) => (
        <p key={line} className="text-sm text-text-muted">{line}</p>
      ))}
    </Card>
  );
}
