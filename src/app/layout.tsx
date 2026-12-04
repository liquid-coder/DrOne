import type { Metadata, Viewport } from "next";
import { Hind_Siliguri } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

// One family that renders both Bangla and Latin text (same as the Figma file).
const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "ShasthoSheba AI — স্বাস্থ্যসেবা AI", template: "%s · ShasthoSheba AI" },
  description:
    "Bilingual healthcare access prototype for Bangladesh: AI navigation, medicine availability, doctors, blood requests and a private health wallet. Round 1 frontend prototype with demo data.",
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${hind.variable} h-full`}>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
