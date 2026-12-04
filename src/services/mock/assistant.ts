/**
 * PART 2 · Round 1 AI Navigator engine (local, rule-based — no LLM call).
 *
 * Pipeline (blueprint 10.2, simplified):
 *   1. detect language  →  2. EMERGENCY SCREEN (always first, short-circuits)
 *   3. intent rules     →  4. grounded answer + sources + optional action
 *
 * Returns the same AssistantReply contract the Round 2 LLM service will use,
 * so the UI does not change when the engine is swapped.
 */
import type { AssistantReply } from "@/types/domain";
import type { AssistantService } from "@/services/types";
import {
  BANGLISH_MARKERS,
  EMERGENCY_MESSAGE,
  INTENT_RULES,
  RED_FLAGS,
  UNCLEAR_FOLLOW_UP,
  UNCLEAR_MESSAGE,
  type MatchRule,
} from "@/mocks/assistant-knowledge";
import { normalize } from "@/lib/search";
import { simulate } from "./db";

export function detectLanguage(text: string): AssistantReply["language"] {
  const bn = /[ঀ-৿]/.test(text);
  const latin = /[a-z]/i.test(text);
  if (bn && latin) return "mixed";
  if (bn) return "bn";
  const words = text.toLowerCase().split(/\W+/);
  return BANGLISH_MARKERS.some((m) => words.includes(m)) ? "mixed" : "en";
}

function hasAny(key: string, terms: string[]): boolean {
  return terms.some((t) => key.includes(normalize(t)));
}

export function matchesRule(text: string, rule: MatchRule): boolean {
  const key = normalize(text);
  if (rule.patterns && hasAny(key, rule.patterns)) return true;
  return !!rule.allOf && rule.allOf.every((group) => hasAny(key, group));
}

/** Pure function — easy to unit-test without the UI. */
export function answer(text: string): AssistantReply {
  const language = detectLanguage(text);
  const l = language === "en" ? "en" : "bn";

  // 1. Emergency screening ALWAYS runs first; nothing else runs if it matches.
  if (RED_FLAGS.some((flag) => matchesRule(text, flag))) {
    return {
      language,
      intent: "emergency_concern",
      riskLevel: "urgent",
      message: EMERGENCY_MESSAGE[l],
      followUpQuestion: null,
      sources: [],
      proposedAction: null,
      disclaimerKey: "emergency",
    };
  }

  // 2. Intent classification — first matching rule wins.
  const rule = INTENT_RULES.find((r) => matchesRule(text, r));
  if (!rule) {
    return {
      language,
      intent: "unsupported_or_unclear",
      riskLevel: "routine",
      message: UNCLEAR_MESSAGE[l],
      followUpQuestion: UNCLEAR_FOLLOW_UP[l],
      sources: [],
      proposedAction: null,
      disclaimerKey: "health_navigation",
    };
  }

  // 3. Grounded navigation answer. The action is only a proposal: the UI
  //    must get an explicit Confirm click before navigating.
  return {
    language,
    intent: rule.intent,
    riskLevel: rule.intent === "symptom_navigation" ? "caution" : "routine",
    message: rule.answer[l],
    followUpQuestion: rule.followUp?.[l] ?? null,
    sources: rule.sources,
    proposedAction: rule.action?.[l] ?? null,
    disclaimerKey: "health_navigation",
  };
}

export const mockAssistantService: AssistantService = {
  send(text) {
    const reply = answer(text);
    // Emergencies answer faster — no artificial "thinking" delay.
    return simulate(reply, reply.riskLevel === "urgent" ? 250 : 700);
  },
};
