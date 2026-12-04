"use client";

import { AlertTriangle, BookOpen, Droplet, FolderLock, Pill, ShieldCheck, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import { useT } from "@/i18n";
import { landingMessages } from "@/i18n/messages/home";
import { ButtonLink, Chip, IconBox, Notice, type Tone } from "@/components/ui";
import { DemoBanner, LanguageToggle, Logo } from "@/components/layout/brand";

/** Public marketing page (Figma W01). */
export function LandingPage() {
  const t = useT(landingMessages);

  const features: { icon: LucideIcon; tone: Tone; title: string; body: string }[] = [
    { icon: Sparkles, tone: "primary", title: t("f1Title"), body: t("f1Body") },
    { icon: Pill, tone: "primary", title: t("f2Title"), body: t("f2Body") },
    { icon: Stethoscope, tone: "info", title: t("f3Title"), body: t("f3Body") },
    { icon: Droplet, tone: "blood", title: t("f4Title"), body: t("f4Body") },
    { icon: FolderLock, tone: "warning", title: t("f5Title"), body: t("f5Body") },
  ];

  return (
    <div className="min-h-dvh bg-surface">
      <DemoBanner />
      <header className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4 lg:px-20 lg:py-5">
        <Logo />
        <nav className="ml-auto hidden items-center gap-8 text-sm font-medium text-text-muted md:flex">
          <a href="#features" className="hover:text-text">{t("navFeatures")}</a>
          <a href="#safety" className="hover:text-text">{t("navSafety")}</a>
        </nav>
        <LanguageToggle className="ml-auto md:ml-0" />
        <ButtonLink href="/welcome/" variant="primary" size="sm" className="hidden sm:inline-flex">
          {t("getStarted")}
        </ButtonLink>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-10 lg:grid-cols-[1fr_520px] lg:gap-16 lg:px-20 lg:py-14">
          <div className="flex flex-col gap-5">
            <Chip tone="primary" className="self-start">{t("badge")}</Chip>
            <h1 className="whitespace-pre-line text-4xl font-bold leading-tight text-text lg:text-[52px] lg:leading-[64px]">{t("heroTitle")}</h1>
            <p className="max-w-xl text-base leading-relaxed text-text-muted">{t("heroBody")}</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/welcome/" icon={<Sparkles className="size-4" aria-hidden />}>{t("ctaAssistant")}</ButtonLink>
              <ButtonLink href="/welcome/" variant="secondary" icon={<Pill className="size-4" aria-hidden />}>{t("ctaMedicine")}</ButtonLink>
            </div>
            <Notice tone="danger" icon={AlertTriangle} className="max-w-xl">Not an emergency service — in an emergency call 999. · জরুরি প্রয়োজনে ৯৯৯-এ কল করুন।</Notice>
          </div>

          {/* Static preview of the AI Navigator */}
          <div className="flex flex-col gap-3.5 rounded-3xl border border-primary-soft bg-primary-tint p-5 lg:p-6" aria-hidden>
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-text-inverse">{t("previewQuestion")}</div>
            <div className="flex flex-col gap-2 rounded-2xl rounded-tl-sm border border-border bg-surface p-4">
              <div className="flex flex-wrap gap-1.5">
                <Chip tone="primary">symptom_navigation</Chip>
                <Chip tone="success">Risk: routine</Chip>
              </div>
              <p className="text-sm leading-relaxed">{t("previewAnswer")}</p>
              <p className="flex items-center gap-1.5 text-[11px] text-text-muted"><BookOpen className="size-3.5" />{t("previewSource")}</p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-surface p-3">
              <IconBox icon={Stethoscope} />
              <p className="flex-1 text-sm font-medium">{t("previewAction")}</p>
              <span className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-text-inverse">✓</span>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto grid max-w-7xl gap-4 px-5 pb-12 sm:grid-cols-2 lg:grid-cols-5 lg:px-20">
          {features.map((f) => (
            <div key={f.title} className="flex flex-col gap-2 rounded-card border border-border bg-surface p-5">
              <IconBox icon={f.icon} tone={f.tone} size="lg" className="self-start" />
              <h2 className="font-semibold">{f.title}</h2>
              <p className="text-sm text-text-muted">{f.body}</p>
            </div>
          ))}
        </section>

        <section id="safety" className="bg-primary-tint">
          <div className="mx-auto max-w-7xl px-5 py-12 lg:px-20">
            <h2 className="mb-6 flex items-center gap-2 text-2xl font-bold text-primary-strong">
              <ShieldCheck className="size-7" aria-hidden /> {t("safetyTitle")}
            </h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {(["s1", "s2", "s3", "s4"] as const).map((k) => (
                <li key={k} className="rounded-card bg-surface p-4 text-sm">{t(k)}</li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="px-5 py-6 text-center text-xs text-text-muted">{t("footer")}</footer>
    </div>
  );
}
