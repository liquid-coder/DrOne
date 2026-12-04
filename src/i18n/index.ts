"use client";

import { useSession } from "@/store/session";
import type { Lang } from "@/types/domain";

/**
 * Each module owns its own message file (src/i18n/messages/<module>.ts) so
 * team members never edit the same file. `defineMessages` forces both
 * languages to have exactly the same keys.
 */
export function defineMessages<K extends string>(messages: { en: Record<K, string>; bn: Record<K, string> }) {
  return messages;
}

type Messages<K extends string> = { en: Record<K, string>; bn: Record<K, string> };

/**
 * const t = useT(homeMessages);  t("greeting")
 * Supports {placeholders}: t("count", { n: 3 })
 */
export function useT<K extends string>(messages: Messages<K>) {
  const lang = useSession((s) => s.lang);
  return (key: K, vars?: Record<string, string | number>) => {
    let text = messages[lang][key];
    if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
    return text;
  };
}

export function useLang(): Lang {
  return useSession((s) => s.lang);
}
