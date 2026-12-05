import type { Metadata } from "next";
import { WalletScreen } from "@/components/records/wallet-screen";

export const metadata: Metadata = { title: "Health Wallet" };

export default function Page() {
  return <WalletScreen />;
}
