"use client";

import { useState } from "react";
import { Check, Pill } from "lucide-react";
import type { MedicineRequest } from "@/types/domain";
import { useLang, useT } from "@/i18n";
import { providerMessages } from "@/i18n/messages/provider";
import { commonMessages } from "@/i18n/messages/common";
import { timeAgo } from "@/lib/time";
import { Button, Card, Field, IconBox, Modal, Select, StatusChip } from "@/components/ui";

export interface ConsoleRequest extends MedicineRequest {
  medicineName: string;
}

type Decide = (id: string, decision: "confirmed" | "declined", note?: string) => Promise<void>;

/** Short, non-identifying patient reference (never the name or phone). */
const patientRef = (id: string) => id.slice(-3).toUpperCase();

export function RequestCard({ request, onDecide }: { request: ConsoleRequest; onDecide: Decide }) {
  const t = useT(providerMessages);
  const lang = useLang();
  const [busy, setBusy] = useState(false);
  const [declining, setDeclining] = useState(false);

  const decide = async (decision: "confirmed" | "declined", note?: string) => {
    setBusy(true);
    try {
      await onDecide(request.id, decision, note);
    } finally {
      setBusy(false);
      setDeclining(false);
    }
  };

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <IconBox icon={Pill} tone="primary" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{request.medicineName}</p>
          <p className="text-sm text-text-muted">{t("patient", { ref: patientRef(request.id) })} · {request.quantity}</p>
          <p className="text-xs text-text-muted">{t("requested", { time: timeAgo(request.requestedAt, lang) })}</p>
          {request.note && <p className="mt-1 text-xs text-text-muted">“{request.note}”</p>}
        </div>
        <StatusChip status={request.status} />
      </div>

      {request.status === "pending" && (
        <div className="flex gap-2">
          <Button size="sm" className="flex-1" loading={busy} icon={<Check className="size-4" aria-hidden />} onClick={() => decide("confirmed")}>
            {t("confirmAvailable")}
          </Button>
          <Button size="sm" variant="outline" className="flex-1" disabled={busy} onClick={() => setDeclining(true)}>
            {t("decline")}
          </Button>
        </div>
      )}

      <DeclineModal open={declining} busy={busy} onClose={() => setDeclining(false)} onConfirm={(note) => decide("declined", note)} />
    </Card>
  );
}

function DeclineModal({ open, busy, onClose, onConfirm }: { open: boolean; busy: boolean; onClose: () => void; onConfirm: (note: string) => void }) {
  const t = useT(providerMessages);
  const tc = useT(commonMessages);
  const reasons = [t("reason_out"), t("reason_reserve"), t("reason_other")];
  const [reason, setReason] = useState(0);

  return (
    <Modal open={open} onClose={onClose} title={t("declineTitle")}>
      <div className="flex flex-col gap-4">
        <Field label={t("declineReason")}>
          {(id) => (
            <Select id={id} value={reason} onChange={(e) => setReason(Number(e.target.value))}>
              {reasons.map((r, i) => (
                <option key={r} value={i}>{r}</option>
              ))}
            </Select>
          )}
        </Field>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>{tc("cancel")}</Button>
          <Button variant="danger" className="flex-1" loading={busy} onClick={() => onConfirm(reasons[reason])}>{t("confirmDecline")}</Button>
        </div>
      </div>
    </Modal>
  );
}
