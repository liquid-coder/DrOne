"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleCheck, Lightbulb, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import type { ChatMessage } from "@/types/domain";
import { services } from "@/services";
import { useT } from "@/i18n";
import { assistantMessages } from "@/i18n/messages/assistant";
import { Button, Card, LoadingList, Notice } from "@/components/ui";
import { MessageList } from "./message-list";
import { Composer, QuickPrompts } from "./composer";

/** Figma 03 / 04 · HealthGuide AI Navigator. */
export function AssistantScreen() {
  // useSearchParams needs a Suspense boundary for the static export build.
  return (
    <Suspense fallback={<LoadingList rows={2} />}>
      <AssistantChat />
    </Suspense>
  );
}

const messageId = () => `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const userMessage = (text: string): ChatMessage => ({ id: messageId(), role: "user", text, at: new Date().toISOString() });

function AssistantChat() {
  const t = useT(assistantMessages);
  const router = useRouter();
  const initialQuestion = useSearchParams().get("q")?.trim() ?? "";

  // A question from Home (?q=) is shown immediately and answered once.
  const [messages, setMessages] = useState<ChatMessage[]>(() => (initialQuestion ? [userMessage(initialQuestion)] : []));
  const [pending, setPending] = useState(Boolean(initialQuestion));
  const [failedText, setFailedText] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const fetchReply = useCallback((text: string, history: ChatMessage[]) => {
    services.assistant.send(text, history).then(
      (reply) => {
        setMessages((prev) => [...prev, { id: messageId(), role: "assistant", text: reply.message, reply, at: new Date().toISOString() }]);
        setPending(false);
      },
      () => {
        setFailedText(text);
        setPending(false);
      },
    );
  }, []);

  const initialSent = useRef(false);
  useEffect(() => {
    if (!initialQuestion || initialSent.current) return;
    initialSent.current = true;
    fetchReply(initialQuestion, []);
    router.replace("/assistant/", { scroll: false }); // a refresh must not resend
  }, [initialQuestion, fetchReply, router]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, pending]);

  const ask = (text: string) => {
    setFailedText(null);
    setMessages((prev) => [...prev, userMessage(text)]);
    setPending(true);
    fetchReply(text, messages);
  };

  const retry = () => {
    if (!failedText) return;
    setFailedText(null);
    setPending(true);
    fetchReply(failedText, messages);
  };

  const reset = () => {
    setMessages([]);
    setFailedText(null);
  };

  const last = messages.at(-1);
  const showPrompts = !pending && (messages.length === 0 || last?.reply?.riskLevel === "routine");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
        <div className="flex items-start gap-2">
          <Notice tone="primary" icon={ShieldCheck} className="flex-1">{t("disclaimer")}</Notice>
          {messages.length > 0 && (
            <Button size="sm" variant="ghost" icon={<RotateCcw className="size-4" aria-hidden />} onClick={reset} disabled={pending}>
              {t("newChat")}
            </Button>
          )}
        </div>

        {messages.length === 0 && <Welcome />}
        <MessageList messages={messages} pending={pending} />
        {failedText && (
          <Notice tone="danger" className="items-center">
            <span className="flex-1">{t("errorReply")}</span>
            <Button size="sm" variant="outline" onClick={retry}>{t("send")}</Button>
          </Notice>
        )}
        <div ref={endRef} />

        <div className="sticky bottom-[84px] z-10 flex flex-col gap-2 bg-bg/95 pt-2 backdrop-blur lg:bottom-6">
          {showPrompts && <QuickPrompts prompts={[t("quick1"), t("quick2"), t("quick3"), t("quick4")]} onPick={ask} disabled={pending} />}
          <Composer onSend={ask} disabled={pending} />
        </div>
      </section>

      <AssistantAside onPick={ask} disabled={pending} />
    </div>
  );
}

function Welcome() {
  const t = useT(assistantMessages);
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Sparkles className="size-7" aria-hidden />
      </span>
      <h2 className="text-xl font-bold">{t("welcomeTitle")}</h2>
      <p className="max-w-md text-sm text-text-muted">{t("welcomeBody")}</p>
    </div>
  );
}

/** Desktop side column: try-it examples and the safety promises. */
function AssistantAside({ onPick, disabled }: { onPick: (text: string) => void; disabled: boolean }) {
  const t = useT(assistantMessages);
  const examples = [t("example1"), t("example2"), t("example3"), t("example4")];
  const safety = [t("safety1"), t("safety2"), t("safety3"), t("safety4")];

  return (
    <aside className="hidden flex-col gap-5 lg:flex">
      <Card className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <Lightbulb className="size-5 text-warning" aria-hidden /> {t("examplesTitle")}
        </h2>
        {examples.map((e) => (
          <button
            key={e}
            type="button"
            disabled={disabled}
            onClick={() => onPick(e)}
            className="rounded-control border border-border px-3 py-2.5 text-left text-sm hover:border-primary-soft hover:bg-primary-tint disabled:opacity-50"
          >
            {e}
          </button>
        ))}
      </Card>
      <Card className="flex flex-col gap-2.5">
        <h2 className="flex items-center gap-2 font-semibold">
          <ShieldCheck className="size-5 text-primary" aria-hidden /> {t("safetyTitle")}
        </h2>
        {safety.map((s) => (
          <p key={s} className="flex gap-2 text-sm text-text-muted">
            <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {s}
          </p>
        ))}
      </Card>
    </aside>
  );
}
