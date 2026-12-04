import type { Metadata } from "next";
import { DoctorsScreen } from "@/components/doctors/doctors-screen";

export const metadata: Metadata = { title: "DoctorConnect" };

export default function Page() {
  return <DoctorsScreen />;
}
