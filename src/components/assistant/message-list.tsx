"use client";

import { Sparkles } from "lucide-react";
import type { ChatMessage } from "@/types/domain";
import { useT } from "@/i18n";
import { assistantMessages } from "@/i18n/messages/assistant";
import { ReplyCard } from "./reply-card";
import { EmergencyReply } from "./emergency-reply";

export function MessageList({ messages, pending }: { messages: ChatMessage[]; pending: boolean }) {
  return (
    <ol className="flex flex-col gap-4" aria-live="polite">
      {messages.map((m) => (
        <li key={m.id} className={m.role === "user" ? "flex justify-end" : "flex gap-2.5"}>
          {m.role === "user" ? <UserBubble text={m.text} /> : <AssistantMessage message={m} />}
        </li>
      ))}
      {pending && (
        <li className="flex gap-2.5">
          <Avatar />
          <TypingBubble />
        </li>
      )}
    </ol>
  );
}

function UserBubble({ text }: { text: string }) {
  const t = useT(assistantMessages);
  return (
    <p className="max-w-[85%] whitespace-pre-wrap rounded-card rounded-tr-sm bg-primary px-4 py-2.5 text-[15px] text-text-inverse lg:max-w-[70%]">
      <span className="sr-only">{t("you")}: </span>
      {text}
    </p>
  );
}

function AssistantMessage({ message }: { message: ChatMessage }) {
  const { reply } = message;
  if (!reply) return null;
  return (
    <>
      <Avatar />
      {reply.riskLevel === "urgent" ? <EmergencyReply reply={reply} /> : <ReplyCard reply={reply} />}
    </>
  );
}

function Avatar() {
  const t = useT(assistantMessages);
  return (
    <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary" title={t("assistant")}>
      <Sparkles className="size-4" aria-hidden />
      <span className="sr-only">{t("assistant")}</span>
    </span>
  );
}

function TypingBubble() {
  const t = useT(assistantMessages);
  return (
    <span role="status" className="flex items-center gap-1 rounded-card rounded-tl-sm border border-border bg-surface px-4 py-3.5">
      <span className="sr-only">{t("typing")}</span>
      {[0, 150, 300].map((delay) => (
        <span key={delay} className="size-2 animate-bounce rounded-full bg-text-muted" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </span>
  );
}
