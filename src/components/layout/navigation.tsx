"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search, UserRound } from "lucide-react";
import { NAV_ITEMS, findNavItem, type NavItem } from "@/config/nav";
import { useLang, useT } from "@/i18n";
import { commonMessages } from "@/i18n/messages/common";
import { useSession } from "@/store/session";
import { cn } from "@/lib/cn";
import { LanguageToggle, Logo } from "./brand";
import { EmergencyCard } from "./emergency";

function isActive(pathname: string, item: NavItem) {
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

/** Desktop (lg+) left navigation. */
export function Sidebar() {
  const pathname = usePathname();
  const lang = useLang();
  const t = useT(commonMessages);

  const link = (item: NavItem) => {
    const active = isActive(pathname, item);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors",
          active ? "bg-primary-soft text-primary-strong" : "text-text-muted hover:bg-muted-bg hover:text-text",
        )}
      >
        <Icon className="size-5" aria-hidden />
        {item.label[lang]}
      </Link>
    );
  };

  return (
    <aside className="sticky top-0 hidden h-dvh w-62 shrink-0 flex-col gap-1 border-r border-border bg-surface px-4 py-6 lg:flex">
      <div className="mb-5 px-1">
        <Logo href="/home" />
      </div>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV_ITEMS.filter((i) => i.group === "patient").map(link)}
      </nav>
      <p className="mt-5 px-3 text-[11px] font-medium uppercase tracking-wide text-text-muted">{t("workspace")}</p>
      <nav aria-label="Workspaces" className="flex flex-col gap-1">
        {NAV_ITEMS.filter((i) => i.group === "workspace").map(link)}
      </nav>
      <div className="flex-1" />
      <EmergencyCard variant="sidebar" />
    </aside>
  );
}

/** Desktop (lg+) header with page title from the nav config. */
export function TopBar() {
  const pathname = usePathname();
  const lang = useLang();
  const t = useT(commonMessages);
  const user = useSession((s) => s.user);
  const item = findNavItem(pathname);

  return (
    <header className="hidden h-18 items-center gap-4 border-b border-border bg-surface px-8 lg:flex">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[22px] font-bold leading-tight text-text">{item?.title[lang]}</h1>
        <p className="truncate text-xs text-text-muted">{item?.subtitle[lang]}</p>
      </div>
      <label className="relative w-80">
        <span className="sr-only">{t("searchPlaceholder")}</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
        <input
          type="search"
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-[10px] bg-muted-bg py-2.5 pl-9 pr-3 text-sm placeholder:text-text-muted focus:outline-none"
        />
      </label>
      <LanguageToggle />
      <button type="button" aria-label="Notifications" className="rounded-full bg-muted-bg p-2.5 hover:bg-border">
        <Bell className="size-4.5" aria-hidden />
      </button>
      <Link href="/profile" className="flex items-center gap-2">
        <span className="rounded-full bg-primary-soft p-2 text-primary-strong">
          <UserRound className="size-4.5" aria-hidden />
        </span>
        <span className="text-sm font-medium">{user?.displayName ?? "Guest"}</span>
      </Link>
    </header>
  );
}

/** Mobile (< lg) header: title + language toggle. */
export function MobileHeader() {
  const pathname = usePathname();
  const lang = useLang();
  const item = findNavItem(pathname);
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur lg:hidden">
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{item?.label[lang] ?? "ShasthoSheba"}</h1>
      <LanguageToggle />
    </header>
  );
}

/** Mobile (< lg) 5-tab bottom bar. */
export function BottomNav() {
  const pathname = usePathname();
  const lang = useLang();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex h-18 items-center justify-around border-t border-border bg-surface px-2 pb-[env(safe-area-inset-bottom)] lg:hidden">
      {NAV_ITEMS.filter((i) => i.mobile).map((item) => {
        const active = isActive(pathname, item);
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className="flex w-16 flex-col items-center gap-0.5">
            <span className={cn("rounded-full px-4 py-1", active && "bg-primary-soft")}>
              <Icon className={cn("size-6", active ? "text-primary" : "text-text-muted")} aria-hidden />
            </span>
            <span className={cn("text-[11px] font-medium", active ? "text-primary" : "text-text-muted")}>{item.label[lang]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
