"use client";

import { useState } from "react";
import { Lock, Minus, Plus, TriangleAlert } from "lucide-react";
import type { BloodComponent, BloodGroup, Urgency } from "@/types/domain";
import { DuplicateRequestError, services } from "@/services";
import { useLang, useT } from "@/i18n";
import { bloodMessages } from "@/i18n/messages/blood";
import { formatDateTime, toBnDigits } from "@/lib/time";
import { cn } from "@/lib/cn";
import { Button, Card, Field, Notice, Segmented, Select, TextInput } from "@/components/ui";

export interface BloodForm {
  bloodGroup: BloodGroup | "";
  component: BloodComponent;
  units: number;
  patientRef: string;
  hospital: string;
  area: string;
  requiredBy: string; // value of <input type="datetime-local">
  urgency: Urgency;
  contactPhone: string;
}

type ErrorCode = "required" | "units" | "future" | "phone";
type FormErrors = Partial<Record<keyof BloodForm, ErrorCode>>;

const GROUPS: BloodGroup[] = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const COMPONENTS: BloodComponent[] = ["whole_blood", "prbc", "platelets", "plasma"];
const URGENCIES: Urgency[] = ["routine", "urgent", "critical"];
const BD_PHONE = /^(?:\+?880|0)1[3-9]\d{8}$/;

const cleanPhone = (phone: string) => phone.replace(/[\s-]/g, "");

/** Bangla digits in Bangla mode, e.g. 2 → ২. */
export function useNumber() {
  const lang = useLang();
  return (n: number) => (lang === "bn" ? toBnDigits(n) : String(n));
}

export function emptyForm(phone = ""): BloodForm {
  return {
    bloodGroup: "",
    component: "whole_blood",
    units: 1,
    patientRef: "",
    hospital: "",
    area: "",
    requiredBy: "",
    urgency: "urgent",
    contactPhone: phone,
  };
}

export function validate(f: BloodForm): FormErrors {
  const e: FormErrors = {};
  if (!f.bloodGroup) e.bloodGroup = "required";
  if (f.units < 1 || f.units > 6) e.units = "units";
  if (!f.patientRef.trim()) e.patientRef = "required";
  if (!f.hospital.trim()) e.hospital = "required";
  if (!f.area.trim()) e.area = "required";
  if (!f.requiredBy) e.requiredBy = "required";
  else if (new Date(f.requiredBy) <= new Date()) e.requiredBy = "future";
  if (!BD_PHONE.test(cleanPhone(f.contactPhone))) e.contactPhone = "phone";
  return e;
}

/** Step 1 · the request form. Values live in the parent so "Edit" keeps them. */
export function BloodRequestForm({
  value,
  onChange,
  onReview,
}: {
  value: BloodForm;
  onChange: (f: BloodForm) => void;
  onReview: () => void;
}) {
  const t = useT(bloodMessages);
  const num = useNumber();
  const [showErrors, setShowErrors] = useState(false);
  const errors = showErrors ? validate(value) : {};
  const err = (key: keyof BloodForm) => (errors[key] ? t(`err_${errors[key]}`) : undefined);
  const set = <K extends keyof BloodForm>(key: K, v: BloodForm[K]) =>
    onChange({ ...value, [key]: v });

  const review = () => {
    if (Object.keys(validate(value)).length > 0) return setShowErrors(true);
    onReview();
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold">{t("formTitle")}</h2>
        <p className="text-sm text-text-muted">{t("formIntro")}</p>
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-xs text-text-muted">
          {t("bloodGroup")} <span className="text-danger">*</span>
        </legend>
        <div className="grid grid-cols-4 gap-2">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={value.bloodGroup === g}
              onClick={() => set("bloodGroup", g)}
              className={cn(
                "rounded-control py-3 text-base font-bold",
                value.bloodGroup === g
                  ? "bg-blood text-text-inverse"
                  : "border border-border bg-surface text-blood hover:bg-blood-soft",
              )}
            >
              {g}
            </button>
          ))}
        </div>
        {err("bloodGroup") && (
          <p role="alert" className="text-xs text-danger">
            {err("bloodGroup")}
          </p>
        )}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("component")} required>
          {(id) => (
            <Select
              id={id}
              value={value.component}
              onChange={(e) => set("component", e.target.value as BloodComponent)}
            >
              {COMPONENTS.map((c) => (
                <option key={c} value={c}>
                  {t(`comp_${c}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-text-muted">{t("units")}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={t("fewer")}
              disabled={value.units <= 1}
              onClick={() => set("units", value.units - 1)}
              className="rounded-full border border-border p-2.5 disabled:opacity-40"
            >
              <Minus className="size-4" aria-hidden />
            </button>
            <span className="min-w-20 text-center font-semibold" aria-live="polite">
              {t("unitsValue", { n: num(value.units) })}
            </span>
            <button
              type="button"
              aria-label={t("more")}
              disabled={value.units >= 6}
              onClick={() => set("units", value.units + 1)}
              className="rounded-full border border-border p-2.5 disabled:opacity-40"
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <Field label={t("patientRef")} required hint={t("patientRefHint")} error={err("patientRef")}>
        {(id) => (
          <TextInput
            id={id}
            value={value.patientRef}
            onChange={(e) => set("patientRef", e.target.value)}
          />
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("hospital")} required error={err("hospital")}>
          {(id) => (
            <TextInput
              id={id}
              value={value.hospital}
              onChange={(e) => set("hospital", e.target.value)}
            />
          )}
        </Field>
        <Field label={t("area")} required error={err("area")}>
          {(id) => (
            <TextInput id={id} value={value.area} onChange={(e) => set("area", e.target.value)} />
          )}
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("requiredBy")} required error={err("requiredBy")}>
          {(id) => (
            <TextInput
              id={id}
              type="datetime-local"
              value={value.requiredBy}
              onChange={(e) => set("requiredBy", e.target.value)}
            />
          )}
        </Field>
        <Field label={t("contactPhone")} required error={err("contactPhone")}>
          {(id) => (
            <TextInput
              id={id}
              type="tel"
              value={value.contactPhone}
              onChange={(e) => set("contactPhone", e.target.value)}
            />
          )}
        </Field>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs text-text-muted">{t("urgency")}</span>
        <Segmented
          label={t("urgency")}
          value={value.urgency}
          onChange={(u) => set("urgency", u)}
          activeClassName="text-blood"
          options={URGENCIES.map((u) => ({ value: u, label: t(`urg_${u}`) }))}
        />
      </div>

      <Notice tone="info" icon={Lock}>
        {t("privacy")}
      </Notice>
      <Button variant="danger" fullWidth onClick={review}>
        {t("review")}
      </Button>
    </Card>
  );
}

/** Step 2 · explicit confirmation before anything is sent (blueprint safety rule). */
export function RequestReview({
  form,
  onEdit,
  onSubmitted,
}: {
  form: BloodForm;
  onEdit: () => void;
  onSubmitted: (id: string) => void;
}) {
  const t = useT(bloodMessages);
  const lang = useLang();
  const num = useNumber();
  const [sending, setSending] = useState(false);
  const [duplicateId, setDuplicateId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const submit = async () => {
    setSending(true);
    setDuplicateId(null);
    setFailed(false);
    try {
      const request = await services.blood.createRequest({
        ...form,
        bloodGroup: form.bloodGroup as BloodGroup,
        requiredBy: new Date(form.requiredBy).toISOString(),
        contactPhone: cleanPhone(form.contactPhone),
      });
      onSubmitted(request.id);
    } catch (e) {
      if (e instanceof DuplicateRequestError) setDuplicateId(e.existingId);
      else setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const rows: [string, string][] = [
    [t("component"), t(`comp_${form.component}`)],
    [t("units"), t("unitsValue", { n: num(form.units) })],
    [t("patientRef"), form.patientRef],
    [t("hospital"), `${form.hospital}, ${form.area}`],
    [t("requiredBy"), formatDateTime(new Date(form.requiredBy).toISOString(), lang)],
    [t("urgency"), t(`urg_${form.urgency}`)],
    [t("contactPhone"), form.contactPhone],
  ];

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{t("reviewTitle")}</h2>
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex size-16 items-center justify-center rounded-card bg-blood-soft text-2xl",
            "font-bold text-blood",
          )}
        >
          {form.bloodGroup}
        </span>
        <p className="text-sm text-text-muted">{t("formIntro")}</p>
      </div>
      <dl className="divide-y divide-border rounded-control border border-border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
            <dt className="text-text-muted">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      {duplicateId && (
        <Notice tone="warning" icon={TriangleAlert}>
          <span className="flex flex-col items-start gap-2">
            {t("duplicate")}
            <Button size="sm" variant="outline" onClick={() => onSubmitted(duplicateId)}>
              {t("viewExisting")}
            </Button>
          </span>
        </Notice>
      )}
      {failed && <Notice tone="danger">{t("failed")}</Notice>}

      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={onEdit} disabled={sending}>
          {t("edit")}
        </Button>
        <Button variant="danger" className="flex-1" loading={sending} onClick={submit}>
          {t("submit")}
        </Button>
      </div>
    </Card>
  );
}
