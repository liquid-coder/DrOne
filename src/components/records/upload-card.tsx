"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import type { RecordType } from "@/types/domain";
import { services } from "@/services";
import { useT } from "@/i18n";
import { cn } from "@/lib/cn";
import { recordMessages } from "@/i18n/messages/records";
import { commonMessages } from "@/i18n/messages/common";
import { Button, Field, Modal, Notice, Select, TextInput } from "@/components/ui";

export const RECORD_TYPES: RecordType[] = [
  "prescription",
  "lab_report",
  "imaging",
  "discharge_summary",
  "vaccination",
];
const ACCEPTED = ["application/pdf", "image/jpeg", "image/png"];
const MAX_BYTES = 10 * 1024 * 1024;

/** Dashed upload card → file check → title/type modal → services.records.upload. */
export function UploadCard({ onUploaded }: { onUploaded: () => void }) {
  const t = useT(recordMessages);
  const tc = useT(commonMessages);
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<"errType" | "errSize" | null>(null);
  const [picked, setPicked] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<RecordType>("prescription");
  const [saving, setSaving] = useState(false);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return setError("errType");
    if (file.size > MAX_BYTES) return setError("errSize");
    setError(null);
    setTitle(file.name.replace(/\.[^.]+$/, ""));
    setPicked(file);
  };

  const save = async () => {
    if (!picked || !title.trim()) return;
    setSaving(true);
    try {
      await services.records.upload({
        title: title.trim(),
        type,
        fileName: picked.name,
        mimeType: picked.type,
        sizeBytes: picked.size,
      });
      setPicked(null);
      onUploaded();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="sr-only"
        tabIndex={-1}
        onChange={onFile}
      />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className={cn(
          "flex items-center gap-4 rounded-card border-2 border-dashed border-primary-soft",
          "bg-primary-tint p-5 text-left hover:border-primary",
        )}
      >
        <span
          className={cn(
            "flex size-12 items-center justify-center rounded-full bg-primary text-text-inverse",
          )}
        >
          <Upload className="size-6" aria-hidden />
        </span>
        <span>
          <span className="block font-semibold text-primary">{t("uploadTitle")}</span>
          <span className="block text-sm text-text-muted">{t("uploadBody")}</span>
        </span>
      </button>
      <p className="text-xs text-text-muted">{t("uploadHint")}</p>
      {error && <Notice tone="danger">{t(error)}</Notice>}

      <Modal open={picked !== null} onClose={() => setPicked(null)} title={t("detailsTitle")}>
        <div className="flex flex-col gap-4">
          <p className="truncate text-sm text-text-muted">{picked?.name}</p>
          <Field label={t("title")} required>
            {(id) => <TextInput id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}
          </Field>
          <Field label={t("type")} required>
            {(id) => (
              <Select id={id} value={type} onChange={(e) => setType(e.target.value as RecordType)}>
                {RECORD_TYPES.map((r) => (
                  <option key={r} value={r}>
                    {t(`type_${r}`)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setPicked(null)}>
              {tc("cancel")}
            </Button>
            <Button className="flex-1" loading={saving} disabled={!title.trim()} onClick={save}>
              {t("save")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
