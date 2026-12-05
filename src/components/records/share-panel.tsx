"use client";

import { useState } from "react";
import { Info, Share2, UserRound } from "lucide-react";
import type { ShareGrant } from "@/types/domain";
import { services } from "@/services";
import { cn } from "@/lib/cn";
import { useLang, useT } from "@/i18n";
import { recordMessages } from "@/i18n/messages/records";
import { useAsync } from "@/lib/use-async";
import { formatDate, toBnDigits } from "@/lib/time";
import { Button, Card, Field, Notice, Segmented, Select, TextInput } from "@/components/ui";

type Days = "1" | "7" | "30";

/** Only verified doctors can receive records. */
const loadVerifiedDoctors = async () =>
  (await services.doctors.search({})).filter((d) => d.verificationStatus === "verified");

export function SharePanel({
  selectedIds,
  onClear,
  onShared,
}: {
  selectedIds: string[];
  onClear: () => void;
  onShared: () => void;
}) {
  const t = useT(recordMessages);
  const lang = useLang();
  const doctors = useAsync(loadVerifiedDoctors, []);
  const [doctorId, setDoctorId] = useState("");
  const [purpose, setPurpose] = useState("");
  const [days, setDays] = useState<Days>("7");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const chosenDoctor = doctorId || doctors.data?.[0]?.id || "";
  const canShare = selectedIds.length > 0 && chosenDoctor && purpose.trim();

  const grant = async () => {
    if (!canShare) return;
    setSaving(true);
    try {
      await services.records.share({
        doctorId: chosenDoctor,
        recordIds: selectedIds,
        purpose: purpose.trim(),
        days: Number(days),
      });
      setPurpose("");
      setDone(true);
      onShared();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 font-semibold">
        <Share2 className="size-5 text-primary" aria-hidden /> {t("shareTitle")}
      </h2>
      {selectedIds.length === 0 ? (
        <p className="text-sm text-text-muted">{done ? t("granted") : t("shareHint")}</p>
      ) : (
        <>
          <p className="text-sm font-medium text-primary">
            {t("selectedCount", {
              n: lang === "bn" ? toBnDigits(selectedIds.length) : selectedIds.length,
            })}
          </p>
          <Field label={t("doctor")} required>
            {(id) => (
              <Select id={id} value={chosenDoctor} onChange={(e) => setDoctorId(e.target.value)}>
                {(doctors.data ?? []).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} — {d.clinic}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={t("purpose")} required>
            {(id) => (
              <TextInput
                id={id}
                value={purpose}
                placeholder={t("purposePlaceholder")}
                onChange={(e) => setPurpose(e.target.value)}
              />
            )}
          </Field>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-text-muted">{t("period")}</span>
            <Segmented
              label={t("period")}
              value={days}
              onChange={setDays}
              options={(["1", "7", "30"] as const).map((d) => ({
                value: d,
                label: t(`days_${d}`),
              }))}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onClear}>
              {t("clear")}
            </Button>
            <Button className="flex-1" loading={saving} disabled={!canShare} onClick={grant}>
              {t("grant")}
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}

export function ActiveShares({
  shares,
  onRevoked,
}: {
  shares: ShareGrant[];
  onRevoked: () => void;
}) {
  const t = useT(recordMessages);
  const lang = useLang();
  const doctors = useAsync(() => services.doctors.search({}), []);
  const nameOf = (id: string) => doctors.data?.find((d) => d.id === id)?.name ?? "";

  const revoke = async (id: string) => {
    await services.records.revokeShare(id);
    onRevoked();
  };

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-semibold">{t("activeShares")}</h2>
      {shares.length === 0 ? (
        <p className="text-sm text-text-muted">{t("noShares")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {shares.map((s) => (
            <li key={s.id} className="flex items-center gap-3">
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full bg-info-soft",
                  "text-info",
                )}
              >
                <UserRound className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{nameOf(s.doctorId)}</p>
                <p className="truncate text-xs text-text-muted">
                  {t("shareLine", {
                    n: lang === "bn" ? toBnDigits(s.recordIds.length) : s.recordIds.length,
                    purpose: s.purpose,
                  })}
                </p>
                <p className="text-xs text-text-muted">
                  {t("expires", { date: formatDate(s.expiresAt, lang) })}
                </p>
              </div>
              <Button size="sm" variant="danger" onClick={() => revoke(s.id)}>
                {t("revoke")}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Notice tone="neutral" icon={Info}>
        {t("revokeNote")}
      </Notice>
    </Card>
  );
}
