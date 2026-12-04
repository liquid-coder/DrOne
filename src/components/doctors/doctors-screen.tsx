"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MapPin, ShieldCheck } from "lucide-react";
import type { Doctor, Specialty } from "@/types/domain";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { doctorMessages } from "@/i18n/messages/doctors";
import { useAsync } from "@/lib/use-async";
import { toBnDigits } from "@/lib/time";
import { EmptyState, ErrorState, FilterPills, LoadingList, SearchInput } from "@/components/ui";
import { DoctorCard } from "./doctor-card";
import { AppointmentModal } from "./appointment-modal";

type Filter = Specialty | "all";
const FILTERS: Filter[] = ["all", "medicine", "ent", "pediatrics", "gynae", "cardiology", "dermatology"];

/** Figma 06 · DoctorConnect. The AI Navigator links here with ?specialty=ent etc. */
export function DoctorsScreen() {
  return (
    <Suspense fallback={<LoadingList />}>
      <DoctorSearch />
    </Suspense>
  );
}

function DoctorSearch() {
  const t = useT(doctorMessages);
  const lang = useLang();
  const fromLink = useSearchParams().get("specialty") as Filter | null;
  const [specialty, setSpecialty] = useState<Filter>(fromLink && FILTERS.includes(fromLink) ? fromLink : "all");
  const [query, setQuery] = useState("");
  const [booking, setBooking] = useState<Doctor | null>(null);

  const { data, loading, error, reload } = useAsync(() => services.doctors.search({ query, specialty }), [query, specialty]);
  const count = data?.length ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <SearchInput value={query} onChange={setQuery} label={t("searchLabel")} placeholder={t("searchPlaceholder")} />
      <FilterPills label={t("specialtyLabel")} value={specialty} onChange={setSpecialty} options={FILTERS.map((f) => ({ value: f, label: t(`spec_${f}`) }))} />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
        <span className="flex items-center gap-1">
          <MapPin className="size-3.5" aria-hidden /> {t("location")}
        </span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="size-3.5 text-primary" aria-hidden /> {t("sortNote")}
        </span>
      </div>

      {loading ? (
        <LoadingList />
      ) : error || !data ? (
        <ErrorState onRetry={reload} />
      ) : count === 0 ? (
        <EmptyState title={t("emptyTitle")} description={t("emptyBody")} />
      ) : (
        <>
          <p className="text-sm font-medium" aria-live="polite">{t("resultCount", { n: lang === "bn" ? toBnDigits(count) : count })}</p>
          <div className="grid gap-4 lg:grid-cols-2">
            {data.map((d) => (
              <DoctorCard key={d.id} doctor={d} onRequest={setBooking} />
            ))}
          </div>
        </>
      )}

      <AppointmentModal doctor={booking} onClose={() => setBooking(null)} />
    </div>
  );
}
