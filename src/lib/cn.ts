import { clsx, type ClassValue } from "clsx";

/** Join conditional class names: cn("p-4", active && "bg-primary") */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/** ৳ 1,200 */
export function formatTaka(amount: number): string {
  return `৳ ${amount.toLocaleString("en-IN")}`;
}
