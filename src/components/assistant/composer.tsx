"use client";

import { useState, type FormEvent } from "react";
import { Mic, Send } from "lucide-react";
import { useT } from "@/i18n";
import { assistantMessages } from "@/i18n/messages/assistant";

/** Message input. Enter sends; empty input is ignored; disabled while waiting. */
export function Composer({ onSend, disabled }: { onSend: (text: string) => void; disabled: boolean }) {
  const t = useT(assistantMessages);
  const [text, setText] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || disabled) return;
    onSend(value);
    setText("");
  };

  return (
    <form onSubmit={submit} className="flex items-center gap-2 rounded-full border border-border bg-surface py-1.5 pl-5 pr-1.5 shadow-sm">
      <label htmlFor="assistant-input" className="sr-only">{t("inputLabel")}</label>
      <input
        id="assistant-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t("placeholder")}
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent py-2 text-[15px] placeholder:text-text-muted focus:outline-none"
      />
      <button type="button" disabled title={t("micDisabled")} aria-label={t("micDisabled")} className="rounded-full p-2.5 text-text-muted opacity-50">
        <Mic className="size-5" aria-hidden />
      </button>
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        aria-label={t("send")}
        className="rounded-full bg-primary p-3 text-text-inverse hover:bg-primary-strong disabled:opacity-50"
      >
        <Send className="size-4" aria-hidden />
      </button>
    </form>
  );
}

/** Suggestion pills shown above the composer. */
export function QuickPrompts({ prompts, onPick, disabled }: { prompts: string[]; onPick: (text: string) => void; disabled: boolean }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {prompts.map((p) => (
        <button
          key={p}
          type="button"
          disabled={disabled}
          onClick={() => onPick(p)}
          className="shrink-0 rounded-full border border-primary-soft bg-surface px-3.5 py-2 text-sm text-primary hover:bg-primary-tint disabled:opacity-50"
        >
          {p}
        </button>
      ))}
    </div>
  );
}
