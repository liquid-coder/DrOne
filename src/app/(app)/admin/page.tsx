import type { Metadata } from "next";
import { AdminConsole } from "@/components/admin/admin-console";

export const metadata: Metadata = { title: "Admin verification" };

export default function Page() {
  return <AdminConsole />;
}
