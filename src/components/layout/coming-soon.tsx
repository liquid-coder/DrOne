"use client";

import { Hammer } from "lucide-react";
import { useT } from "@/i18n";
import { profileMessages } from "@/i18n/messages/home";
import { EmptyState } from "@/components/ui";

/** Temporary page body until the owning team member replaces page.tsx. */
export function ComingSoon({ part, title }: { part: 2 | 3 | 4; title: string }) {
  const t = useT(profileMessages);
  return (
    <div className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold lg:hidden">
        <Hammer className="size-5" aria-hidden /> {title}
      </h2>
      <EmptyState title={title} description={t("comingSoon", { part })} />
    </div>
  );
}
