"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Droplet, FolderHeart, Mic, Pill, Send, ShieldCheck, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import { useT } from "@/i18n";
import { homeMessages } from "@/i18n/messages/home";
import { useSession } from "@/store/session";
import { IconBox, SectionHeader, type Tone } from "@/components/ui";
import { EmergencyCard } from "@/components/layout/emergency";
import { RecentRequests } from "./recent-requests";
import { UpcomingCard } from "./upcoming-card";

/** Figma 02 (mobile) / W02 (desktop) · Home dashboard. */
export function HomeDashboard() {
  const t = useT(homeMessages);
  const user = useSession((s) => s.user);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px] lg:gap-6">
      <div className="flex min-w-0 flex-col gap-5 lg:gap-6">
        <div className="lg:hidden">
          <h2 className="text-[22px] font-bold">{t("greeting", { name: user?.displayName.split(" ")[0] ?? "" })}</h2>
          <p className="text-xs text-text-muted">{user?.area}</p>
        </div>
        <EmergencyCard variant="strip" className="lg:hidden" />
        <AiAskCard />
        <QuickServices />
        <RecentRequests />
      </div>

      <aside className="flex flex-col gap-5">
        <EmergencyCard className="hidden lg:flex" />
        <UpcomingCard />
        <TrustCard />
      </aside>
    </div>
  );
}

/** Sends the question to the AI Navigator page (Part 2 reads ?q=). */
function AiAskCard() {
  const t = useT(homeMessages);
  const router = useRouter();
  const [question, setQuestion] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    router.push(q ? `/assistant/?q=${encodeURIComponent(q)}` : "/assistant/");
  };

  return (
    <section className="flex flex-col gap-3 rounded-[20px] bg-primary p-5 text-text-inverse lg:p-6">
      <h2 className="flex items-center gap-2 text-base font-semibold lg:text-lg">
        <Sparkles className="size-6" aria-hidden /> {t("aiTitle")}
      </h2>
      <p className="text-sm opacity-95">{t("aiBody")}</p>
      <form onSubmit={submit} className="flex items-center gap-2 rounded-control bg-surface py-1.5 pl-4 pr-1.5">
        <label htmlFor="home-ai" className="sr-only">{t("aiTitle")}</label>
        <input
          id="home-ai"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t("aiPlaceholder")}
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-text placeholder:text-text-muted focus:outline-none"
        />
        <Mic className="size-5 shrink-0 text-primary" aria-hidden />
        <button type="submit" aria-label={t("aiSend")} className="rounded-full bg-primary p-2.5 text-text-inverse hover:bg-primary-strong">
          <Send className="size-4" aria-hidden />
        </button>
      </form>
    </section>
  );
}

function QuickServices() {
  const t = useT(homeMessages);
  const tiles: { href: string; icon: LucideIcon; tone: Tone; title: string; sub: string }[] = [
    { href: "/doctors/", icon: Stethoscope, tone: "info", title: t("qDoctor"), sub: t("qDoctorSub") },
    { href: "/medicines/", icon: Pill, tone: "primary", title: t("qMedicine"), sub: t("qMedicineSub") },
    { href: "/blood/", icon: Droplet, tone: "blood", title: t("qBlood"), sub: t("qBloodSub") },
    { href: "/records/", icon: FolderHeart, tone: "warning", title: t("qRecords"), sub: t("qRecordsSub") },
  ];
  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title={t("quickServices")} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {tiles.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className="flex items-center gap-3 rounded-card border border-border bg-surface p-3 transition-colors hover:border-primary-soft hover:bg-primary-tint lg:flex-col lg:items-start lg:p-4"
          >
            <IconBox icon={tile.icon} tone={tile.tone} size="lg" />
            <span className="min-w-0">
              <span className="block font-medium leading-tight lg:font-semibold">{tile.title}</span>
              <span className="hidden text-xs text-text-muted lg:block">{tile.sub}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function TrustCard() {
  const t = useT(homeMessages);
  return (
    <section className="flex flex-col gap-2 rounded-card border border-primary-soft bg-primary-tint p-4">
      <h2 className="flex items-center gap-2 font-semibold text-primary-strong">
        <ShieldCheck className="size-5" aria-hidden /> {t("trustTitle")}
      </h2>
      {(["trust1", "trust2", "trust3"] as const).map((k) => (
        <p key={k} className="flex items-start gap-2 text-xs">
          <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> {t(k)}
        </p>
      ))}
    </section>
  );
}
