import type { Metadata } from "next";
import { BloodLinkScreen } from "@/components/blood/bloodlink-screen";

export const metadata: Metadata = { title: "BloodLink" };

export default function Page() {
  return <BloodLinkScreen />;
}
