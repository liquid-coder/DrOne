"use client";

import { useCallback, useState } from "react";
import { useSession } from "@/store/session";
import { LoadingList } from "@/components/ui";
import { BloodRequestForm, RequestReview, emptyForm, type BloodForm } from "./blood-form";
import { RequestStatus } from "./request-status";
import { BloodFacilities, MyBloodRequests } from "./blood-side";

type Step = "form" | "review" | "status";

/** Figma 07 · BloodLink: form → review → submit → status. */
export function BloodLinkScreen() {
  // Wait for the saved session so the contact phone can be prefilled.
  const hydrated = useSession((s) => s.hydrated);
  return hydrated ? <BloodLink /> : <LoadingList />;
}

function BloodLink() {
  const phone = useSession((s) => s.user?.phone ?? "");
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState<BloodForm>(() => emptyForm(phone));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const openStatus = (id: string) => {
    setActiveId(id);
    setStep("status");
  };

  const startNew = () => {
    setForm(emptyForm(phone));
    setActiveId(null);
    setStep("form");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
      <div className="min-w-0">
        {step === "form" && (
          <BloodRequestForm value={form} onChange={setForm} onReview={() => setStep("review")} />
        )}
        {step === "review" && (
          <RequestReview form={form} onEdit={() => setStep("form")} onSubmitted={openStatus} />
        )}
        {step === "status" && activeId && (
          <RequestStatus key={activeId} id={activeId} onNew={startNew} onChanged={refresh} />
        )}
      </div>
      <aside className="flex flex-col gap-5">
        <MyBloodRequests refreshKey={refreshKey} onOpen={openStatus} />
        <BloodFacilities />
      </aside>
    </div>
  );
}
