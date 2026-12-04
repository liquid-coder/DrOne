import {
  Droplet,
  FolderHeart,
  House,
  Pill,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { Bilingual } from "@/types/domain";

export interface NavItem {
  href: string;
  icon: LucideIcon;
  label: Bilingual;
  /** Page heading shown in the desktop top bar / mobile header. */
  title: Bilingual;
  subtitle: Bilingual;
  /** Shown in the 5-item mobile bottom bar. */
  mobile: boolean;
  group: "patient" | "workspace";
  /** Team part that owns the page (for the handbook). */
  owner: 1 | 2 | 3 | 4;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/home", icon: House, mobile: true, group: "patient", owner: 1,
    label: { bn: "হোম", en: "Home" },
    title: { bn: "শুভ দিন 👋", en: "Good day 👋" },
    subtitle: { bn: "আজ কী সাহায্য দরকার?", en: "What do you need help with today?" } },
  { href: "/assistant", icon: Sparkles, mobile: true, group: "patient", owner: 2,
    label: { bn: "AI সহায়ক", en: "AI Assistant" },
    title: { bn: "HealthGuide AI", en: "HealthGuide AI" },
    subtitle: { bn: "নিরাপদ স্বাস্থ্য নির্দেশনা — রোগনির্ণয় নয়", en: "Safe health navigation — not a diagnosis" } },
  { href: "/doctors", icon: Stethoscope, mobile: false, group: "patient", owner: 3,
    label: { bn: "ডাক্তার", en: "Find Care" },
    title: { bn: "ডাক্তার খুঁজুন", en: "Find a doctor" },
    subtitle: { bn: "যাচাইকৃত ডাক্তার ও অ্যাপয়েন্টমেন্ট", en: "Verified doctors and appointment requests" } },
  { href: "/medicines", icon: Pill, mobile: true, group: "patient", owner: 3,
    label: { bn: "ওষুধ", en: "Medicines" },
    title: { bn: "ওষুধ খুঁজুন · MediFind", en: "MediFind" },
    subtitle: { bn: "কাছের ফার্মেসিতে প্রাপ্যতা", en: "Availability at nearby pharmacies" } },
  { href: "/blood", icon: Droplet, mobile: true, group: "patient", owner: 4,
    label: { bn: "রক্ত", en: "Blood Help" },
    title: { bn: "রক্তের অনুরোধ · BloodLink", en: "BloodLink" },
    subtitle: { bn: "যাচাইকৃত ফ্যাসিলিটিতে গোপন অনুরোধ", en: "Private requests to verified facilities" } },
  { href: "/records", icon: FolderHeart, mobile: true, group: "patient", owner: 4,
    label: { bn: "রেকর্ড", en: "My Records" },
    title: { bn: "আমার রেকর্ড · Health Wallet", en: "Health Wallet" },
    subtitle: { bn: "গোপন রেকর্ড, সম্মতিভিত্তিক শেয়ার", en: "Private records, consent-based sharing" } },
  { href: "/profile", icon: UserRound, mobile: false, group: "patient", owner: 1,
    label: { bn: "প্রোফাইল", en: "Profile" },
    title: { bn: "প্রোফাইল", en: "Profile" },
    subtitle: { bn: "ভাষা, ডেমো সেটিংস", en: "Language and demo settings" } },
  { href: "/provider", icon: Store, mobile: false, group: "workspace", owner: 3,
    label: { bn: "ফার্মেসি কনসোল", en: "Pharmacy console" },
    title: { bn: "Shasthya Pharmacy · স্টাফ", en: "Shasthya Pharmacy · Staff" },
    subtitle: { bn: "অনুরোধ নিশ্চিত করুন ও স্টক আপডেট করুন", en: "Confirm requests and update stock" } },
  { href: "/admin", icon: ShieldCheck, mobile: false, group: "workspace", owner: 4,
    label: { bn: "অ্যাডমিন", en: "Admin" },
    title: { bn: "অ্যাডমিন · যাচাই সারি", en: "Admin · Verification queue" },
    subtitle: { bn: "প্রোভাইডার যাচাই ও অডিট", en: "Provider verification and audit" } },
];

export function findNavItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find((item) => pathname === item.href || pathname.startsWith(item.href + "/"));
}
