"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/store/session";
import { DemoBanner } from "./brand";
import { BottomNav, MobileHeader, Sidebar, TopBar } from "./navigation";

/**
 * Signed-in layout for every page under app/(app)/.
 * Desktop: sidebar + top bar. Mobile: header + bottom tab bar.
 * Pages only render their own content — never another header or nav.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hydrated = useSession((s) => s.hydrated);
  const user = useSession((s) => s.user);

  useEffect(() => {
    if (hydrated && !user) router.replace("/welcome/");
  }, [hydrated, user, router]);

  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <MobileHeader />
        <DemoBanner />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 lg:px-8 lg:pb-10 lg:pt-7">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
