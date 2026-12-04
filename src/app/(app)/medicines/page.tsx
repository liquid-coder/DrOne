import type { Metadata } from "next";
import { MediFindScreen } from "@/components/medicines/medifind-screen";

export const metadata: Metadata = { title: "MediFind" };

export default function Page() {
  return <MediFindScreen />;
}
