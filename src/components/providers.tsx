"use client";

import { useEffect, type ReactNode } from "react";
import { useSession } from "@/store/session";

/** Reads persisted session from localStorage after the static HTML mounts. */
export function Providers({ children }: { children: ReactNode }) {
  const lang = useSession((s) => s.lang);

  useEffect(() => {
    Promise.resolve(useSession.persist.rehydrate()).finally(() => useSession.setState({ hydrated: true }));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return children;
}
