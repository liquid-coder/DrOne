"use client";

import { BookOpen } from "lucide-react";
import type { AssistantReply, RiskLevel } from "@/types/domain";
import { useT } from "@/i18n";
import { assistantMessages } from "@/i18n/messages/assistant";
import { Chip, type Tone } from "@/components/ui";
import { ActionCard } from "./action-card";

const RISK_TONE: Record<RiskLevel, Tone> = { routine: "success", caution: "warning", urgent: "danger" };

/** A routine / caution answer: chips, message, follow-up, sources, action. */
export function ReplyCard({ reply }: { reply: AssistantReply }) {
  const t = useT(assistantMessages);

  return (
    <div className="flex max-w-[92%] flex-col gap-3 rounded-card rounded-tl-sm border border-border bg-surface p-4 lg:max-w-[85%]">
      <div className="flex flex-wrap gap-1.5">
        <Chip tone="primary">{t(`intent_${reply.intent}`)}</Chip>
        <Chip tone={RISK_TONE[reply.riskLevel]}>{t(`risk_${reply.riskLevel}`)}</Chip>
      </div>

      <p className="text-[15px] leading-relaxed">{reply.message}</p>
      {reply.followUpQuestion && <p className="text-sm italic text-text-muted">{reply.followUpQuestion}</p>}

      {reply.sources.length > 0 && (
        <div className="flex flex-col gap-1 border-t border-border pt-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">{t("sources")}</p>
          {reply.sources.map((s) => (
            <p key={s.sourceId} className="flex items-center gap-1.5 text-xs text-text-muted">
              <BookOpen className="size-3.5 shrink-0" aria-hidden /> {s.label}
            </p>
          ))}
        </div>
      )}

      {reply.proposedAction && <ActionCard action={reply.proposedAction} />}
    </div>
  );
}
