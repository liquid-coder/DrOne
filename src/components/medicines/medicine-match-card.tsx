"use client";

import { Pill, TriangleAlert } from "lucide-react";
import type { Medicine } from "@/types/domain";
import { useT } from "@/i18n";
import { medicineMessages } from "@/i18n/messages/medicines";
import { IconBox } from "@/components/ui";

/** The medicine the user selected: brand, strength, form, generic, pack. */
export function MedicineMatchCard({ medicine, onChange }: { medicine: Medicine; onChange?: () => void }) {
  const t = useT(medicineMessages);
  return (
    <div className="flex flex-col gap-2 rounded-card border border-primary-soft bg-primary-tint p-4">
      <div className="flex items-start gap-3">
        <IconBox icon={Pill} tone="primary" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {medicine.brandName} {medicine.strength} · {t(`form_${medicine.dosageForm}`)}
          </p>
          <p className="text-sm text-text-muted">{t("generic", { name: medicine.genericName, pack: medicine.packSize })}</p>
        </div>
        {onChange && (
          <button type="button" onClick={onChange} className="text-sm font-medium text-primary hover:underline">
            {t("changeMedicine")}
          </button>
        )}
      </div>
      <p className="flex items-center gap-1.5 text-xs text-warning">
        <TriangleAlert className="size-3.5 shrink-0" aria-hidden /> {t("substituteWarning")}
      </p>
    </div>
  );
}

/** One option in the "several medicines match" list (blueprint Journey B). */
export function MedicineOption({ medicine, onPick }: { medicine: Medicine; onPick: () => void }) {
  const t = useT(medicineMessages);
  return (
    <button
      type="button"
      onClick={onPick}
      className="flex w-full items-center gap-3 rounded-card border border-border bg-surface p-3.5 text-left hover:border-primary-soft hover:bg-primary-tint"
    >
      <IconBox icon={Pill} tone="neutral" size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">
          {medicine.brandName} {medicine.strength}
        </span>
        <span className="block text-xs text-text-muted">
          {medicine.genericName} · {t(`form_${medicine.dosageForm}`)}
        </span>
      </span>
    </button>
  );
}
