/**
 * PART 2 OWNS THIS FILE.
 * Placeholder so the app builds. Replace the body of `send` with the
 * rule-based engine described in the team handbook (Part 2, step 2).
 */
import type { AssistantService } from "@/services/types";
import { simulate } from "./db";

export const mockAssistantService: AssistantService = {
  send() {
    return simulate({
      language: "en",
      intent: "unsupported_or_unclear",
      riskLevel: "routine",
      message: "The AI Navigator is being built (Part 2).",
      followUpQuestion: null,
      sources: [],
      proposedAction: null,
      disclaimerKey: "health_navigation",
    });
  },
};
