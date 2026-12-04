import type { ISODate, Lang } from "@/types/domain";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/** Relative-time helpers used to build realistic demo timestamps. */
export const minutesAgo = (n: number): ISODate => new Date(Date.now() - n * MIN).toISOString();
export const hoursAgo = (n: number): ISODate => new Date(Date.now() - n * HOUR).toISOString();
export const daysAgo = (n: number): ISODate => new Date(Date.now() - n * DAY).toISOString();
export const hoursFromNow = (n: number): ISODate => new Date(Date.now() + n * HOUR).toISOString();
export const daysFromNow = (n: number): ISODate => new Date(Date.now() + n * DAY).toISOString();

export function hoursSince(date: ISODate): number {
  return (Date.now() - new Date(date).getTime()) / HOUR;
}

/** "25 min ago" / "২৫ মিনিট আগে" */
export function timeAgo(date: ISODate, lang: Lang): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.max(1, Math.round(diff / MIN));
  if (mins < 60) return lang === "bn" ? `${toBnDigits(mins)} মিনিট আগে` : `${mins} min ago`;
  const hours = Math.round(diff / HOUR);
  if (hours < 24) return lang === "bn" ? `${toBnDigits(hours)} ঘণ্টা আগে` : `${hours} h ago`;
  const days = Math.round(diff / DAY);
  return lang === "bn" ? `${toBnDigits(days)} দিন আগে` : `${days} day${days > 1 ? "s" : ""} ago`;
}

/** "Today, 6:30 PM" style label. */
export function formatDateTime(date: ISODate, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatDate(date: ISODate, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export function toBnDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}
