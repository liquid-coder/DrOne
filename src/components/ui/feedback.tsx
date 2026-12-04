"use client";

import { useEffect, type ReactNode } from "react";
import { AlertCircle, Inbox, X } from "lucide-react";
import { useT } from "@/i18n";
import { commonMessages } from "@/i18n/messages/common";
import { Button } from "./button";
import { cn } from "@/lib/cn";

/** Grey placeholder blocks while data loads (low-bandwidth friendly). */
export function LoadingList({ rows = 3, className }: { rows?: number; className?: string }) {
  const t = useT(commonMessages);
  return (
    <div className={cn("flex flex-col gap-3", className)} aria-busy="true" aria-label={t("loading")}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-card bg-muted-bg" />
      ))}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-border bg-surface px-6 py-10 text-center">
      <Inbox className="size-8 text-text-muted" aria-hidden />
      <p className="font-semibold text-text">{title}</p>
      {description && <p className="max-w-sm text-sm text-text-muted">{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ onRetry, message }: { onRetry?: () => void; message?: string }) {
  const t = useT(commonMessages);
  return (
    <div role="alert" className="flex flex-col items-center gap-2 rounded-card border border-danger-soft bg-danger-tint px-6 py-8 text-center">
      <AlertCircle className="size-7 text-danger" aria-hidden />
      <p className="font-semibold text-danger">{t("errorTitle")}</p>
      {message && <p className="text-sm text-danger">{message}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t("retry")}
        </Button>
      )}
    </div>
  );
}

/** Accessible modal: bottom sheet on mobile, centred dialog on desktop. */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const t = useT(commonMessages);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-text/40 lg:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-surface p-5 lg:max-w-lg lg:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t("close")} className="rounded-full p-2 hover:bg-muted-bg">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
