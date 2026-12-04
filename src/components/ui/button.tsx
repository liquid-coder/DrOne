import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "danger" | "outline" | "ghost";
export type ButtonSize = "md" | "sm";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-text-inverse hover:bg-primary-strong",
  secondary: "bg-primary-tint text-primary border border-primary-soft hover:bg-primary-soft",
  danger: "bg-danger text-text-inverse hover:brightness-95",
  outline: "bg-surface text-text border border-border hover:bg-muted-bg",
  ghost: "text-primary hover:bg-primary-tint",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-12 px-5 text-[15px] rounded-control",
  sm: "min-h-9 px-3.5 text-sm rounded-full",
};

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  icon?: ReactNode;
}

const base =
  "inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export function buttonClass({ variant = "primary", size = "md", fullWidth }: StyleProps, className?: string) {
  return cn(base, variants[variant], sizes[size], fullWidth && "w-full", className);
}

type ButtonProps = StyleProps & ComponentProps<"button"> & { loading?: boolean };

export function Button({ variant, size, fullWidth, icon, loading, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={buttonClass({ variant, size, fullWidth }, className)}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

type ButtonLinkProps = StyleProps & ComponentProps<typeof Link>;

/** Same look as Button, for navigation. */
export function ButtonLink({ variant, size, fullWidth, icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClass({ variant, size, fullWidth }, className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
