"use client";

import { UserRound } from "lucide-react";
import type { Doctor } from "@/types/domain";
import { useLang, useT } from "@/i18n";
import { doctorMessages } from "@/i18n/messages/doctors";
import { commonMessages } from "@/i18n/messages/common";
import { formatTaka } from "@/lib/cn";
import { formatDateTime, toBnDigits } from "@/lib/time";
import { Button, Card, Chip, VerifiedBadge } from "@/components/ui";

export function DoctorCard({ doctor, onRequest }: { doctor: Doctor; onRequest: (doctor: Doctor) => void }) {
  const t = useT(doctorMessages);
  const tc = useT(commonMessages);
  const lang = useLang();
  const verified = doctor.verificationStatus === "verified";
  const km = lang === "bn" ? toBnDigits(doctor.distanceKm) : doctor.distanceKm;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-info-soft text-info">
          <UserRound className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 font-semibold">
            <span className="truncate">{doctor.name}</span>
            <VerifiedBadge status={doctor.verificationStatus} compact />
          </p>
          <p className="text-xs text-text-muted">{doctor.credentials}</p>
          <p className="text-xs text-text-muted">{doctor.clinic} · {tc("kmAway", { km })}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-text-muted">{t("fee")}</p>
          <p className="font-semibold">{formatTaka(doctor.consultationFee)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Chip tone={verified ? "success" : "warning"}>{verified ? tc("verified") : tc("pendingVerification")}</Chip>
        <Chip tone="primary" dot={false}>{t(`spec_${doctor.specialty}`)}</Chip>
        {doctor.nextSlot && <Chip tone="info" dot={false}>{t("nextSlot", { time: formatDateTime(doctor.nextSlot, lang) })}</Chip>}
        {doctor.modes.includes("video") && <Chip tone="neutral" dot={false}>{t("video")}</Chip>}
      </div>

      <Button variant="secondary" fullWidth onClick={() => onRequest(doctor)}>
        {t("requestAppointment")}
      </Button>
    </Card>
  );
}
