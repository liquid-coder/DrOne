"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { Search, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-control border border-border bg-surface px-3.5 py-3 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none";

interface FieldProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: (id: string) => ReactNode;
}

/** Label + control + error message, with correct a11y wiring. */
export function Field({ label, required, error, hint, children }: FieldProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs text-text-muted">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children(id)}
      {hint && !error && <p className="text-xs text-text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({ icon: Icon, className, ...rest }: ComponentProps<"input"> & { icon?: LucideIcon }) {
  if (!Icon) return <input className={cn(control, className)} {...rest} />;
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-text-muted" aria-hidden />
      <input className={cn(control, "pl-11", className)} {...rest} />
    </div>
  );
}

export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <select className={cn(control, "appearance-none bg-[length:16px] pr-9", className)} {...rest}>
      {children}
    </select>
  );
}

export function TextArea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-24", className)} {...rest} />;
}

/** Big rounded search box used at the top of list screens. */
export function SearchInput({ value, onChange, placeholder, label, className }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-text-muted" aria-hidden />
      <input
        type="search"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(control, "py-3.5 pl-11")}
      />
    </div>
  );
}

/** Horizontal pill filters (single select). Scrolls sideways on mobile. */
export function FilterPills<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-sm transition-colors",
              active ? "bg-primary text-text-inverse" : "border border-border bg-surface text-text hover:bg-muted-bg",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Segmented control (e.g. Routine / Urgent / Critical). */
export function Segmented<T extends string>({ options, value, onChange, label, activeClassName = "text-primary" }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; activeClassName?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-control bg-muted-bg p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn("flex-1 rounded-[10px] py-2 text-sm font-medium transition-colors", active ? cn("bg-surface shadow-sm", activeClassName) : "text-text-muted")}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
