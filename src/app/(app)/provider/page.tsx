import type { Metadata } from "next";
import { PharmacyConsole } from "@/components/provider/pharmacy-console";

export const metadata: Metadata = { title: "Pharmacy console" };

export default function Page() {
  return <PharmacyConsole />;
}
