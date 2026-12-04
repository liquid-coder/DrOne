import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/** White rounded card with border — the main container in every screen. */
export function Card({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cn("rounded-card border border-border bg-surface p-4 lg:p-5", className)} {...rest} />;
}

export type Tone = "primary" | "success" | "warning" | "danger" | "info" | "blood" | "neutral";

const toneBg: Record<Tone, string> = {
  primary: "bg-primary-soft text-primary-strong",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  blood: "bg-blood-soft text-blood",
  neutral: "bg-muted-bg text-text-muted",
};

/** Small rounded square holding an icon, tinted by tone. */
export function IconBox({ icon: Icon, tone = "primary", size = "md", className }: { icon: LucideIcon; tone?: Tone; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = { sm: "p-1.5 rounded-lg", md: "p-2 rounded-[10px]", lg: "p-2.5 rounded-xl" }[size];
  const icon = { sm: "size-4", md: "size-5", lg: "size-6" }[size];
  return (
    <span className={cn("inline-flex shrink-0", box, toneBg[tone], className)}>
      <Icon className={icon} aria-hidden />
    </span>
  );
}

/** Status pill with a dot — Figma "Status Chip". */
export function Chip({ tone = "neutral", children, dot = true, className }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium leading-none", toneBg[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

const noticeTone: Record<"info" | "warning" | "danger" | "primary" | "neutral", string> = {
  info: "bg-info-soft text-info",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-tint text-danger",
  primary: "bg-primary-tint text-primary-strong",
  neutral: "bg-muted-bg text-text-muted",
};

/** Inline message box (privacy notes, disclaimers, warnings). */
export function Notice({ tone = "info", icon: Icon, children, className }: { tone?: keyof typeof noticeTone; icon?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2 rounded-control p-3 text-xs leading-relaxed", noticeTone[tone], className)}>
      {Icon && <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />}
      <div>{children}</div>
    </div>
  );
}

/** "Recent requests ............ View all" */
export function SectionHeader({ title, action, className }: { title: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <h2 className="text-base font-semibold text-text lg:text-lg">{title}</h2>
      {action}
    </div>
  );
}
