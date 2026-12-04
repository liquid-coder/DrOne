"use client";

import Link from "next/link";
import { Droplet, Pill, Stethoscope, type LucideIcon } from "lucide-react";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { homeMessages } from "@/i18n/messages/home";
import { commonMessages } from "@/i18n/messages/common";
import { useAsync } from "@/lib/use-async";
import { formatDateTime, timeAgo } from "@/lib/time";
import { Card, EmptyState, ErrorState, IconBox, LoadingList, SectionHeader, StatusChip } from "@/components/ui";

interface Row {
  id: string;
  href: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
  status: Parameters<typeof StatusChip>[0]["status"];
  at: string;
}

type Translate = (key: keyof typeof homeMessages.en, vars?: Record<string, string | number>) => string;

/** Merges the user's medicine, blood and appointment requests, newest first. */
async function loadRows(t: Translate, lang: "bn" | "en"): Promise<Row[]> {
  const [meds, blood, appts] = await Promise.all([
    services.medicines.listMyRequests(),
    services.blood.listMyRequests(),
    services.appointments.listMine(),
  ]);

  const medRows = await Promise.all(
    meds.map(async (r): Promise<Row> => {
      const [medicine, pharmacy] = await Promise.all([services.medicines.getById(r.medicineId), services.facilities.getProvider(r.pharmacyId)]);
      return {
        id: r.id, href: "/medicines/", icon: Pill, status: r.status, at: r.requestedAt,
        title: t("medicineRequest", { medicine: `${medicine?.brandName ?? ""} ${medicine?.strength ?? ""}`, qty: r.quantity }),
        subtitle: pharmacy?.name ?? "",
      };
    }),
  );

  const bloodRows = blood.map((r): Row => ({
    id: r.id, href: "/blood/", icon: Droplet, status: r.status, at: r.createdAt,
    title: t("bloodRequest", { group: r.bloodGroup, units: r.units }),
    subtitle: r.hospital,
  }));

  const apptRows = await Promise.all(
    appts.map(async (a): Promise<Row> => {
      const doctor = await services.doctors.getById(a.doctorId);
      return {
        id: a.id, href: "/doctors/", icon: Stethoscope, status: a.status, at: a.createdAt,
        title: t("appointmentRequest", { doctor: doctor?.name ?? "" }),
        subtitle: `${doctor?.clinic ?? ""} · ${formatDateTime(a.requestedSlot, lang)}`,
      };
    }),
  );

  return [...medRows, ...bloodRows, ...apptRows].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
}

export function RecentRequests() {
  const t = useT(homeMessages);
  const tc = useT(commonMessages);
  const lang = useLang();
  const { data, loading, error, reload } = useAsync(() => loadRows(t, lang), [lang]);

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title={t("recentRequests")} />
      {loading ? (
        <LoadingList rows={2} />
      ) : error || !data ? (
        <ErrorState onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState title={tc("empty")} description={t("noRequests")} />
      ) : (
        <Card className="flex flex-col p-0 lg:p-0">
          {data.map((row) => (
            <Link key={row.id} href={row.href} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-0 hover:bg-muted-bg lg:px-5">
              <IconBox icon={row.icon} tone="neutral" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{row.title}</span>
                <span className="block truncate text-xs text-text-muted">{row.subtitle}</span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <StatusChip status={row.status} />
                <span className="text-[11px] text-text-muted">{timeAgo(row.at, lang)}</span>
              </span>
            </Link>
          ))}
        </Card>
      )}
    </section>
  );
}
