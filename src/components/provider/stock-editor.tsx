"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { Medicine, StockStatus } from "@/types/domain";
import { useT } from "@/i18n";
import { providerMessages } from "@/i18n/messages/provider";
import { Button, Card, Segmented, StockChip, TextInput, UpdatedAt } from "@/components/ui";

export interface InventoryRow {
  medicine: Medicine;
  status: StockStatus;
  price?: number;
  updatedAt?: string;
}

type Save = (medicineId: string, inStock: boolean, price?: number) => Promise<void>;

/** One editable stock line. Draft state resets when the saved row changes (see key in parent). */
export function StockRow({ row, onSave }: { row: InventoryRow; onSave: Save }) {
  const t = useT(providerMessages);
  const [inStock, setInStock] = useState(row.status !== "out_of_stock" && row.status !== "unknown" ? "yes" : "no");
  const [price, setPrice] = useState(row.price ? String(row.price) : "");
  const [saving, setSaving] = useState(false);
  const priceNumber = Number(price);
  const priceValid = price === "" || (Number.isFinite(priceNumber) && priceNumber > 0);

  const save = async () => {
    setSaving(true);
    try {
      await onSave(row.medicine.id, inStock === "yes", price ? priceNumber : undefined);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          {row.medicine.brandName} {row.medicine.strength}
        </p>
        <p className="text-xs text-text-muted">{row.medicine.genericName}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <StockChip status={row.status} />
          <UpdatedAt date={row.updatedAt} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-56">
          <Segmented
            label={row.medicine.brandName}
            value={inStock}
            onChange={setInStock}
            options={[
              { value: "yes", label: t("inStock") },
              { value: "no", label: t("outOfStock") },
            ]}
          />
        </div>
        <label className="sr-only" htmlFor={`price-${row.medicine.id}`}>{t("priceLabel")}</label>
        <div className="w-24">
          <TextInput
            id={`price-${row.medicine.id}`}
            inputMode="decimal"
            placeholder="৳"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-invalid={!priceValid}
            className="py-2"
          />
        </div>
        <Button size="sm" loading={saving} disabled={!priceValid} icon={<Check className="size-4" aria-hidden />} onClick={save}>
          {t("save")}
        </Button>
      </div>
    </Card>
  );
}
