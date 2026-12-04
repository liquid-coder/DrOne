"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, RotateCcw, ShieldCheck, Store, UserRound } from "lucide-react";
import type { Lang } from "@/types/domain";
import { services } from "@/services";
import { useT } from "@/i18n";
import { profileMessages } from "@/i18n/messages/home";
import { useSession } from "@/store/session";
import { Button, ButtonLink, Card, IconBox, Notice, Segmented } from "@/components/ui";

export function ProfileSettings() {
  const t = useT(profileMessages);
  const router = useRouter();
  const { user, lang, setLang, signOut } = useSession();
  const [resetDone, setResetDone] = useState(false);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <Card className="flex items-center gap-4">
        <IconBox icon={UserRound} size="lg" />
        <div>
          <p className="text-lg font-semibold">{user?.displayName}</p>
          <p className="text-sm text-text-muted">{user?.phone} · {user?.area}</p>
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("language")}</h2>
        <Segmented<Lang>
          label={t("language")}
          value={lang}
          onChange={setLang}
          options={[{ value: "bn", label: "বাংলা" }, { value: "en", label: "English" }]}
        />
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("demoTools")}</h2>
        <p className="text-sm text-text-muted">{t("demoToolsBody")}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <ButtonLink href="/provider/" variant="outline" icon={<Store className="size-4" aria-hidden />}>{t("openPharmacy")}</ButtonLink>
          <ButtonLink href="/admin/" variant="outline" icon={<ShieldCheck className="size-4" aria-hidden />}>{t("openAdmin")}</ButtonLink>
        </div>
        <Button
          variant="secondary"
          icon={<RotateCcw className="size-4" aria-hidden />}
          onClick={() => {
            services.resetDemoData();
            setResetDone(true);
          }}
        >
          {t("reset")}
        </Button>
        {resetDone && <Notice tone="primary">{t("resetDone")}</Notice>}
      </Card>

      <Button
        variant="outline"
        icon={<LogOut className="size-4" aria-hidden />}
        onClick={() => {
          signOut();
          router.push("/");
        }}
      >
        {t("signOut")}
      </Button>
    </div>
  );
}
