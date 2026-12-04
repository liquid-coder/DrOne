"use client";

import { useState } from "react";
import { ChevronRight, Hospital, MapPin, Phone } from "lucide-react";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { commonMessages } from "@/i18n/messages/common";
import { useAsync } from "@/lib/use-async";
import { toBnDigits } from "@/lib/time";
import { Card, Chip, ErrorState, IconBox, LoadingList, Modal, Notice } from "@/components/ui";
import { cn } from "@/lib/cn";

/**
 * Nearest emergency departments. Reused by Home, the sidebar and the
 * AI Navigator emergency flow (Part 2).
 */
export function EmergencyFacilityList() {
  const t = useT(commonMessages);
  const lang = useLang();
  const { data, loading, error, reload } = useAsync(() => services.facilities.listEmergencyDepartments(), []);

  if (loading) return <LoadingList rows={2} />;
  if (error || !data) return <ErrorState onRetry={reload} />;

  return (
    <div className="flex flex-col gap-3">
      {data.map((f) => (
        <Card key={f.id} className="flex flex-col gap-2 p-4">
          <div className="flex items-center gap-3">
            <IconBox icon={Hospital} tone="danger" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-text">{f.name}</p>
              <p className="text-xs text-text-muted">
                {t("kmAway", { km: lang === "bn" ? toBnDigits(f.distanceKm) : f.distanceKm })} · {f.open24h ? t("open24h") : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Chip tone="success">{t("verified")}</Chip>
            <span className="flex-1" />
            <a href={`tel:${f.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1 rounded-full bg-muted-bg px-3 py-1.5 text-xs text-text">
              <Phone className="size-3.5" aria-hidden /> {f.phone}
            </a>
            <a
              href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(f.name)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-primary-tint px-3 py-1.5 text-xs text-primary"
            >
              <MapPin className="size-3.5" aria-hidden /> {t("directions")}
            </a>
          </div>
        </Card>
      ))}
      <Notice tone="neutral">{t("emergencyNoDispatch")}</Notice>
    </div>
  );
}

/** Red emergency card. `variant="strip"` = compact mobile banner. */
export function EmergencyCard({ variant = "card", className }: { variant?: "card" | "strip" | "sidebar"; className?: string }) {
  const t = useT(commonMessages);
  const [open, setOpen] = useState(false);

  const modal = (
    <Modal open={open} onClose={() => setOpen(false)} title={t("nearestEmergency")}>
      <EmergencyFacilityList />
    </Modal>
  );

  if (variant === "sidebar") {
    return (
      <div className={cn("rounded-card border border-danger-soft bg-danger-tint p-3.5", className)}>
        <a href="tel:999" className="flex items-center gap-2 font-semibold text-danger">
          <Phone className="size-4" aria-hidden /> {t("emergencyTitle")} {t("call999")}
        </a>
        <button type="button" onClick={() => setOpen(true)} className="mt-1 text-left text-xs text-danger underline-offset-2 hover:underline">
          {t("nearestEmergency")}
        </button>
        {modal}
      </div>
    );
  }

  if (variant === "strip") {
    return (
      <>
        <button type="button" onClick={() => setOpen(true)} className={cn("flex w-full items-center gap-3 rounded-card bg-danger px-4 py-3.5 text-left text-text-inverse", className)}>
          <Phone className="size-5 shrink-0" aria-hidden />
          <span className="flex-1">
            <span className="block font-semibold">{t("emergencyTitle")}</span>
            <span className="block text-xs opacity-90">{t("call999")} · {t("nearestEmergency")}</span>
          </span>
          <ChevronRight className="size-5" aria-hidden />
        </button>
        {modal}
      </>
    );
  }

  return (
    <div className={cn("flex flex-col gap-3 rounded-[20px] bg-danger p-5 text-text-inverse", className)}>
      <div className="flex items-center gap-2">
        <Phone className="size-5" aria-hidden />
        <h2 className="text-lg font-semibold">{t("emergencyTitle")}</h2>
      </div>
      <p className="text-sm opacity-95">{t("emergencyBody")}</p>
      <div className="flex flex-col gap-2">
        <a href="tel:999" className="flex items-center justify-center gap-2 rounded-control bg-surface py-3 font-semibold text-danger">
          <Phone className="size-4" aria-hidden /> {t("call999")}
        </a>
        <button type="button" onClick={() => setOpen(true)} className="flex items-center justify-center gap-2 rounded-control border border-white/40 py-2.5 text-sm font-medium">
          <Hospital className="size-4" aria-hidden /> {t("nearestEmergency")}
        </button>
      </div>
      {modal}
    </div>
  );
}
