"use client";

import { useState } from "react";
import { CircleCheck, Info } from "lucide-react";
import type { Doctor } from "@/types/domain";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { doctorMessages } from "@/i18n/messages/doctors";
import { commonMessages } from "@/i18n/messages/common";
import { formatDateTime } from "@/lib/time";
import { cn } from "@/lib/cn";
import { Button, ButtonLink, Modal, Notice, Segmented, StatusChip } from "@/components/ui";

type Mode = "in_person" | "video";
const HOUR = 3_600_000;

/** Three request slots from the doctor's next free slot: +0h, +24h, +48h. */
function slotsFor(doctor: Doctor): string[] {
  const base = doctor.nextSlot ? new Date(doctor.nextSlot).getTime() : Date.now() + 2 * HOUR;
  return [0, 24, 48].map((h) => new Date(base + h * HOUR).toISOString());
}

export function AppointmentModal({ doctor, onClose }: { doctor: Doctor | null; onClose: () => void }) {
  const t = useT(doctorMessages);
  return (
    <Modal open={doctor !== null} onClose={onClose} title={t("modalTitle")}>
      {/* key: fresh form state for each doctor */}
      {doctor && <AppointmentForm key={doctor.id} doctor={doctor} onClose={onClose} />}
    </Modal>
  );
}

function AppointmentForm({ doctor, onClose }: { doctor: Doctor; onClose: () => void }) {
  const t = useT(doctorMessages);
  const tc = useT(commonMessages);
  const lang = useLang();
  const slots = slotsFor(doctor);
  const [slot, setSlot] = useState(slots[0]);
  const [mode, setMode] = useState<Mode>("in_person");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  const submit = async () => {
    setSending(true);
    setFailed(false);
    try {
      await services.appointments.request({ doctorId: doctor.id, slot, mode });
      setSent(true);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <CircleCheck className="size-12 text-success" aria-hidden />
        <p className="font-semibold">{t("sentTitle")}</p>
        <StatusChip status="pending" />
        <p className="text-sm text-text-muted">{t("sentBody", { doctor: doctor.name, time: formatDateTime(slot, lang) })}</p>
        <div className="flex w-full gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>{t("done")}</Button>
          <ButtonLink href="/home/" className="flex-1">{t("goHome")}</ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="font-semibold">{doctor.name}</p>
        <p className="text-sm text-text-muted">{doctor.clinic}</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xs text-text-muted">{t("chooseSlot")}</legend>
        {slots.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={slot === s}
            onClick={() => setSlot(s)}
            className={cn(
              "rounded-control border px-4 py-3 text-left text-sm",
              slot === s ? "border-primary bg-primary-tint font-semibold text-primary" : "border-border hover:bg-muted-bg",
            )}
          >
            {formatDateTime(s, lang)}
          </button>
        ))}
      </fieldset>

      {doctor.modes.length > 1 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-text-muted">{t("mode")}</p>
          <Segmented label={t("mode")} value={mode} onChange={setMode} options={doctor.modes.map((m) => ({ value: m, label: t(`mode_${m}`) }))} />
        </div>
      )}

      <Notice tone="info" icon={Info}>{t("requestNotice")}</Notice>
      {failed && <Notice tone="danger">{tc("errorTitle")}</Notice>}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={onClose}>{tc("cancel")}</Button>
        <Button className="flex-1" loading={sending} onClick={submit}>{t("sendRequest")}</Button>
      </div>
    </div>
  );
}
