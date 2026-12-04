import type { Metadata } from "next";
import { AssistantScreen } from "@/components/assistant/assistant-screen";

export const metadata: Metadata = { title: "AI Navigator" };

export default function Page() {
  return <AssistantScreen />;
}
