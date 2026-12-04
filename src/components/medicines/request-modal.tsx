"use client";

import { useState } from "react";
import { CircleCheck, Info } from "lucide-react";
import type { Medicine, PharmacyAvailability } from "@/types/domain";
import { services } from "@/services";
import { useT } from "@/i18n";
import { medicineMessages } from "@/i18n/messages/medicines";
import { commonMessages } from "@/i18n/messages/common";
import { Button, Field, Modal, Notice, Select } from "@/components/ui";
import { isInStock } from "./pharmacy-row";

interface Props {
  medicine: Medicine;
  target: PharmacyAvailability | null;
  onClose: () => void;
  onSent: () => void;
}

/** Availability / reservation request. Nothing is reserved until the pharmacy confirms. */
export function RequestModal({ medicine, target, onClose, onSent }: Props) {
  const t = useT(medicineMessages);
  const tc = useT(commonMessages);
  const quantities = [t("qty_strip1"), t("qty_strip2"), t("qty_box")];
  const [quantity, setQuantity] = useState(0);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  const close = () => {
    setSent(false);
    setFailed(false);
    setQuantity(0);
    onClose();
  };

  const submit = async () => {
    if (!target) return;
    setSending(true);
    setFailed(false);
    try {
      await services.medicines.createRequest({ medicineId: medicine.id, pharmacyId: target.pharmacy.id, quantity: quantities[quantity] });
      setSent(true);
      onSent();
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const title = target && !isInStock(target.status) ? t("askTitle") : t("requestTitle");

  return (
    <Modal open={target !== null} onClose={close} title={sent ? t("sentTitle") : title}>
      {target && sent && (
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <CircleCheck className="size-12 text-success" aria-hidden />
          <p className="text-sm text-text-muted">{t("sentBody", { pharmacy: target.pharmacy.name })}</p>
          <Button fullWidth onClick={close}>{t("done")}</Button>
        </div>
      )}
      {target && !sent && (
        <div className="flex flex-col gap-4">
          <div>
            <p className="font-semibold">{medicine.brandName} {medicine.strength}</p>
            <p className="text-sm text-text-muted">{target.pharmacy.name} · {target.pharmacy.address}</p>
          </div>
          <Field label={t("quantity")}>
            {(id) => (
              <Select id={id} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
                {quantities.map((q, i) => (
                  <option key={q} value={i}>{q}</option>
                ))}
              </Select>
            )}
          </Field>
          <Notice tone="info" icon={Info}>{t("requestNotice")}</Notice>
          {failed && <Notice tone="danger">{tc("errorTitle")}</Notice>}
          <div className="flex gap-2">
            <Button variant="outline" onClick={close} className="flex-1">{tc("cancel")}</Button>
            <Button onClick={submit} loading={sending} className="flex-1">{t("sendRequest")}</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
