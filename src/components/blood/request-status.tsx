"use client";

import { useEffect } from "react";
import { Check, Phone, ShieldAlert } from "lucide-react";
import { services } from "@/services";
import { useLang, useT } from "@/i18n";
import { bloodMessages } from "@/i18n/messages/blood";
import { useAsync } from "@/lib/use-async";
import { formatDateTime, timeAgo } from "@/lib/time";
import { cn } from "@/lib/cn";
import { Button, Card, ErrorState, LoadingList, Notice, StatusChip } from "@/components/ui";
import { useNumber } from "./blood-form";

/** Loads the request plus the name and phone of every facility that replied. */
async function loadStatus(id: string) {
  const request = await services.blood.getRequest(id);
  if (!request) return null;
  const responses = await Promise.all(
    request.responses.map(async (r) => {
      const facility = await services.facilities.getProvider(r.facilityId);
      return { ...r, name: facility?.name ?? "", phone: facility?.phone ?? "" };
    }),
  );
  return { request, responses };
}

/** Step 3 · status timeline. Polls every 5 s while waiting for a facility. */
export function RequestStatus({
  id,
  onNew,
  onChanged,
}: {
  id: string;
  onNew: () => void;
  onChanged: () => void;
}) {
  const t = useT(bloodMessages);
  const lang = useLang();
  const num = useNumber();
  const { data, error, reload } = useAsync(() => loadStatus(id), [id]);
  const status = data?.request.status;

  useEffect(() => {
    if (status !== "submitted") return;
    const timer = setInterval(reload, 5000);
    return () => clearInterval(timer);
  }, [status, reload]);

  // Tell the parent when the status changes so "My requests" refreshes too.
  useEffect(() => {
    if (status) onChanged();
  }, [status, onChanged]);

  if (error) return <ErrorState onRetry={reload} />;
  if (data === undefined) return <LoadingList rows={2} />; // keep old data visible while polling
  if (data === null) return <ErrorState />;

  const { request, responses } = data;
  const active = request.status === "submitted" || request.status === "facility_responded";
  const steps = [
    { label: t("step1"), done: true },
    { label: t("step2"), done: responses.length > 0 },
    { label: t("step3"), done: responses.length > 0 },
  ];

  const cancel = async () => {
    await services.blood.cancelRequest(request.id);
    reload();
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-16 shrink-0 items-center justify-center rounded-card bg-blood-soft",
            "text-2xl font-bold text-blood",
          )}
        >
          {request.bloodGroup}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{t("statusTitle")}</h2>
          <p className="text-sm text-text-muted">
            {t("unitsValue", { n: num(request.units) })} · {t(`comp_${request.component}`)} ·{" "}
            {request.hospital}
          </p>
          <p className="text-xs text-text-muted">
            {t("neededBy", { time: formatDateTime(request.requiredBy, lang) })}
          </p>
        </div>
        <StatusChip status={request.status} />
      </div>

      <ol className="flex flex-col gap-3">
        {steps.map((s, i) => (
          <li key={s.label} className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-bold",
                s.done ? "bg-success text-text-inverse" : "bg-muted-bg text-text-muted",
              )}
            >
              {s.done ? <Check className="size-4" aria-hidden /> : i + 1}
            </span>
            <span className={cn("text-sm", s.done ? "font-medium" : "text-text-muted")}>
              {s.label}
            </span>
          </li>
        ))}
      </ol>

      {request.status === "submitted" && (
        <p className="text-sm text-text-muted" aria-live="polite">
          {t("waiting")}
        </p>
      )}

      {responses.map((r) => (
        <div
          key={r.facilityId}
          className={cn(
            "flex flex-col gap-2 rounded-control border border-success-soft bg-success-soft/40",
            "p-3.5",
          )}
        >
          <p className="font-medium">{r.name}</p>
          <p className="text-sm">{r.message}</p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-muted">{timeAgo(r.respondedAt, lang)}</span>
            <a
              href={`tel:${r.phone.replace(/[^+\d]/g, "")}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-sm",
                "text-text-inverse",
              )}
            >
              <Phone className="size-4" aria-hidden /> {t("call")}
            </a>
          </div>
        </div>
      ))}

      <Notice tone="neutral" icon={ShieldAlert}>
        {t("safety")}
      </Notice>

      <div className="flex gap-2">
        {active && (
          <Button variant="outline" className="flex-1" onClick={cancel}>
            {t("cancel")}
          </Button>
        )}
        <Button variant="secondary" className="flex-1" onClick={onNew}>
          {t("newRequest")}
        </Button>
      </div>
    </Card>
  );
}
