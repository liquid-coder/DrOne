"use client";

import Link from "next/link";
import { Globe, HeartPulse } from "lucide-react";
import { useSession } from "@/store/session";
import { useT } from "@/i18n";
import { commonMessages } from "@/i18n/messages/common";
import { cn } from "@/lib/cn";

export function Logo({ href = "/", size = "md" }: { href?: string; size?: "md" | "lg" }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="ShasthoSheba AI">
      <span className={cn("inline-flex rounded-[10px] bg-primary text-text-inverse", size === "lg" ? "p-4 rounded-3xl" : "p-1.5")}>
        <HeartPulse className={size === "lg" ? "size-10" : "size-6"} aria-hidden />
      </span>
      {size === "md" && (
        <span className="flex flex-col leading-tight">
          <span className="font-semibold text-text">স্বাস্থ্যসেবা AI</span>
          <span className="text-[11px] text-text-muted">ShasthoSheba</span>
        </span>
      )}
    </Link>
  );
}

/** বাংলা | EN pill. Switches the whole UI instantly. */
export function LanguageToggle({ className }: { className?: string }) {
  const lang = useSession((s) => s.lang);
  const toggle = useSession((s) => s.toggleLang);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={lang === "bn" ? "Switch to English" : "বাংলায় দেখুন"}
      className={cn("inline-flex items-center gap-1.5 rounded-full bg-muted-bg px-3 py-1.5 text-xs font-medium text-text-muted hover:bg-border", className)}
    >
      <Globe className="size-4" aria-hidden />
      <span className={cn(lang === "bn" && "text-primary-strong")}>বাংলা</span>
      <span aria-hidden>|</span>
      <span className={cn(lang === "en" && "text-primary-strong")}>EN</span>
    </button>
  );
}

/** Yellow strip required on every screen that shows sample data. */
export function DemoBanner() {
  const t = useT(commonMessages);
  return (
    <div className="bg-warning-soft px-4 py-1.5 text-center text-[11px] font-medium text-warning">
      <span className="lg:hidden">{t("demoBannerShort")}</span>
      <span className="hidden lg:inline">{t("demoBanner")}</span>
    </div>
  );
}
