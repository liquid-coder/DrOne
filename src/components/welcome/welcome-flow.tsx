"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, KeyRound, Phone } from "lucide-react";
import type { Lang } from "@/types/domain";
import { useT } from "@/i18n";
import { welcomeMessages } from "@/i18n/messages/home";
import { commonMessages } from "@/i18n/messages/common";
import { useSession } from "@/store/session";
import { Button, Card, Field, Notice, TextInput } from "@/components/ui";
import { Logo } from "@/components/layout/brand";
import { cn } from "@/lib/cn";

const BD_MOBILE = /^(?:\+?880|0)1[3-9]\d{8}$/;

/** Figma 01 · Welcome / Onboarding. Mock OTP — no SMS integration in Round 1. */
export function WelcomeFlow() {
  const t = useT(welcomeMessages);
  const tc = useT(commonMessages);
  const router = useRouter();
  const { lang, setLang, signIn } = useSession();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string>();

  const finish = (number: string) => {
    signIn(number, lang);
    router.push("/home/");
  };

  const onPhone = (e: FormEvent) => {
    e.preventDefault();
    const clean = phone.replace(/[\s-]/g, "");
    if (!BD_MOBILE.test(clean)) return setError(t("phoneError"));
    setError(undefined);
    setStep("otp");
  };

  const onOtp = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) return setError(t("otpError"));
    finish(phone);
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center gap-5 px-5 py-10">
      <Logo size="lg" href="/" />
      <h1 className="text-3xl font-bold">স্বাস্থ্যসেবা AI</h1>
      <p className="text-center text-sm text-text-muted">{t("tagline")}</p>

      <Card className="w-full">
        <p className="mb-2.5 font-semibold">{t("chooseLanguage")} · Choose language</p>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("chooseLanguage")}>
          {(["bn", "en"] as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={lang === l}
              onClick={() => setLang(l)}
              className={cn(
                "rounded-control border py-3 font-medium",
                lang === l ? "border-primary bg-primary-soft text-primary-strong" : "border-border bg-surface",
              )}
            >
              {l === "bn" ? "বাংলা" : "English"}
            </button>
          ))}
        </div>
      </Card>

      {step === "phone" ? (
        <form onSubmit={onPhone} className="flex w-full flex-col gap-4" noValidate>
          <Field label={t("phoneLabel")} required error={error}>
            {(id) => (
              <TextInput id={id} icon={Phone} type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
            )}
          </Field>
          <Button type="submit" fullWidth>{t("sendOtp")}</Button>
        </form>
      ) : (
        <form onSubmit={onOtp} className="flex w-full flex-col gap-4" noValidate>
          <Field label={t("otpLabel")} required error={error} hint={t("otpHint")}>
            {(id) => (
              <TextInput id={id} icon={KeyRound} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
            )}
          </Field>
          <Button type="submit" fullWidth>{t("verify")}</Button>
        </form>
      )}

      <Button variant="ghost" fullWidth onClick={() => finish("+880 1700-000000")}>{t("demoLogin")}</Button>
      <Notice tone="danger" icon={AlertTriangle} className="w-full">{tc("notEmergencyService")}</Notice>
      <p className="text-center text-[11px] text-text-muted">{t("terms")}</p>
    </main>
  );
}
