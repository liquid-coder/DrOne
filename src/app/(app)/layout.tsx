import { AppShell } from "@/components/layout/app-shell";

/** Every page inside app/(app)/ gets the sidebar / bottom-nav shell. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
