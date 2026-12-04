"use client";

import { Clock, FileText } from "lucide-react";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { homeMessages } from "@/i18n/messages/home";
import { useAsync } from "@/lib/use-async";
import { formatDate, formatDateTime } from "@/lib/time";
import { Card } from "@/components/ui";

interface Item {
  id: string;
  icon: typeof Clock;
  title: string;
  detail: string;
}

export function UpcomingCard() {
  const t = useT(homeMessages);
  const lang = useLang();

  const { data } = useAsync(async (): Promise<Item[]> => {
    const [appts, shares] = await Promise.all([services.appointments.listMine(), services.records.listShares()]);
    const apptItems = await Promise.all(
      appts
        .filter((a) => a.status === "pending" || a.status === "confirmed")
        .map(async (a) => {
          const doctor = await services.doctors.getById(a.doctorId);
          return { id: a.id, icon: Clock, title: doctor?.name ?? "", detail: formatDateTime(a.requestedSlot, lang) };
        }),
    );
    const shareItems = await Promise.all(
      shares
        .filter((s) => !s.revokedAt && new Date(s.expiresAt) > new Date())
        .map(async (s) => {
          const doctor = await services.doctors.getById(s.doctorId);
          return { id: s.id, icon: FileText, title: t("shareActive", { doctor: doctor?.name ?? "" }), detail: t("expires", { date: formatDate(s.expiresAt, lang) }) };
        }),
    );
    return [...apptItems, ...shareItems];
  }, [lang]);

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-semibold">{t("upcoming")}</h2>
      {!data ? (
        <div className="h-16 animate-pulse rounded-control bg-muted-bg" />
      ) : data.length === 0 ? (
        <p className="text-sm text-text-muted">{t("nothingUpcoming")}</p>
      ) : (
        data.map(({ id, icon: Icon, title, detail }) => (
          <div key={id} className="flex gap-2.5">
            <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0">
              <p className="text-sm font-medium">{title}</p>
              <p className="text-xs text-text-muted">{detail}</p>
            </div>
          </div>
        ))
      )}
    </Card>
  );
}
