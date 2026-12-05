"use client";

import { useState } from "react";
import { Check, Circle, Info } from "lucide-react";
import type { VerificationApplication } from "@/types/domain";
import { services } from "@/services";
import { cn } from "@/lib/cn";
import { useLang, useT } from "@/i18n";
import { adminMessages } from "@/i18n/messages/admin";
import { formatDateTime } from "@/lib/time";
import { Button, Field, Notice, StatusChip, TextArea } from "@/components/ui";

type Decision = "verified" | "rejected" | "pending";

/** Checklist + note + decision. Give it key={app.id} so the note resets per application. */
export function ApplicationDetail({
  app,
  onDecided,
}: {
  app: VerificationApplication;
  onDecided: () => void;
}) {
  const t = useT(adminMessages);
  const lang = useLang();
  const [note, setNote] = useState(app.decisionNote ?? "");
  const [noteError, setNoteError] = useState(false);
  const [busy, setBusy] = useState<Decision | null>(null);
  // The reviewer ticks each check as they confirm it (pre-filled from the application).
  const [checks, setChecks] = useState(() =>
    app.checklist.map((c) => c.done || app.status === "verified"),
  );
  const allChecked = checks.every(Boolean);
  const toggle = (i: number) => setChecks((prev) => prev.map((v, j) => (j === i ? !v : v)));

  const decide = async (decision: Decision) => {
    if (decision === "rejected" && !note.trim()) return setNoteError(true);
    setBusy(decision);
    try {
      await services.admin.decide(app.id, decision, note.trim() || undefined);
      onDecided();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold">{app.providerName}</p>
          <p className="text-sm text-text-muted">
            {t(`type_${app.providerType}`)} · {app.summary}
          </p>
        </div>
        <StatusChip status={app.status} />
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          {t("checklist")}
        </p>
        <ul className="flex flex-col gap-2">
          {app.checklist.map((c, i) => (
            <li key={c.label}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checks[i]}
                disabled={app.status !== "pending"}
                onClick={() => toggle(i)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-control p-1 text-left text-sm",
                  "hover:bg-muted-bg disabled:hover:bg-transparent",
                )}
              >
                {checks[i] ? (
                  <span
                    className={cn(
                      "flex size-5 items-center justify-center rounded-full bg-success",
                      "text-text-inverse",
                    )}
                  >
                    <Check className="size-3.5" aria-hidden />
                  </span>
                ) : (
                  <Circle className="size-5 text-text-muted" aria-hidden />
                )}
                <span className={checks[i] ? "" : "text-text-muted"}>{c.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Field label={t("note")} error={noteError ? t("noteRequired") : undefined}>
        {(id) => (
          <TextArea
            id={id}
            value={note}
            placeholder={t("notePlaceholder")}
            onChange={(e) => {
              setNote(e.target.value);
              setNoteError(false);
            }}
          />
        )}
      </Field>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button
            icon={<Check className="size-4" aria-hidden />}
            disabled={!allChecked || busy !== null || app.status === "verified"}
            loading={busy === "verified"}
            onClick={() => decide("verified")}
          >
            {t("verify")}
          </Button>
          <Button
            variant="outline"
            disabled={busy !== null}
            loading={busy === "pending"}
            onClick={() => decide("pending")}
          >
            {t("requestInfo")}
          </Button>
          <Button
            variant="danger"
            disabled={busy !== null}
            loading={busy === "rejected"}
            onClick={() => decide("rejected")}
          >
            {t("reject")}
          </Button>
        </div>
        {!allChecked && app.status === "pending" && (
          <p className="text-xs text-warning">{t("verifyHint")}</p>
        )}
      </div>

      {app.decidedAt && (
        <p className="text-xs text-text-muted">
          {t("decided", { who: app.decidedBy ?? "", date: formatDateTime(app.decidedAt, lang) })}
          {app.decisionNote ? ` · “${app.decisionNote}”` : ""}
        </p>
      )}
      <Notice tone="neutral" icon={Info}>
        {t("auditNote")}
      </Notice>
    </div>
  );
}
