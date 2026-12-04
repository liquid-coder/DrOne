"use client";

import { AlertTriangle, Phone } from "lucide-react";
import type { AssistantReply } from "@/types/domain";
import { useT } from "@/i18n";
import { assistantMessages } from "@/i18n/messages/assistant";
import { EmergencyFacilityList } from "@/components/layout/emergency";

/**
 * Figma 04 · Emergency escalation. Replaces the normal answer entirely:
 * no follow-up questions, no other actions — just 999 and nearest EDs.
 */
export function EmergencyReply({ reply }: { reply: AssistantReply }) {
  const t = useT(assistantMessages);

  return (
    <div className="flex w-full flex-col gap-4 lg:max-w-[85%]" role="alert">
      <div className="flex flex-col gap-3 rounded-[20px] bg-danger p-5 text-text-inverse">
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <AlertTriangle className="size-6" aria-hidden /> {t("emergencyTitle")}
        </h3>
        <p className="text-[15px] leading-relaxed">{reply.message}</p>
        <a href="tel:999" className="flex items-center justify-center gap-2 rounded-control bg-surface py-3 font-semibold text-danger">
          <Phone className="size-5" aria-hidden /> {t("call999")}
        </a>
        <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
          {[t("intent_emergency_concern"), t("risk_urgent"), t("routinePaused")].map((label) => (
            <span key={label} className="rounded-full bg-white/20 px-2.5 py-1">{label}</span>
          ))}
        </div>
      </div>

      <h3 className="font-semibold">{t("nearestEmergency")}</h3>
      <EmergencyFacilityList />
    </div>
  );
}
