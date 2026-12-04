import type { DoctorService, FacilityService } from "@/services/types";
import { bloodFacilities, doctors, emergencyFacilities, pharmacies } from "@/mocks/providers";
import { matches } from "@/lib/search";
import { simulate } from "./db";

export const mockDoctorService: DoctorService = {
  search({ query = "", specialty = "all" }) {
    const result = doctors
      .filter((d) => specialty === "all" || d.specialty === specialty)
      .filter((d) => matches(query, [d.name, d.specialty, d.clinic, d.credentials, d.area]))
      // Verified first, then nearest. Never sort by paid placement (blueprint §12).
      .sort((a, b) => Number(b.verificationStatus === "verified") - Number(a.verificationStatus === "verified") || a.distanceKm - b.distanceKm);
    return simulate(result);
  },
  getById: (id) => simulate(doctors.find((d) => d.id === id)),
};

export const mockFacilityService: FacilityService = {
  listEmergencyDepartments: () => simulate([...emergencyFacilities].sort((a, b) => a.distanceKm - b.distanceKm)),
  listBloodFacilities: () => simulate(bloodFacilities),
  getProvider: (id) =>
    simulate([...pharmacies, ...doctors, ...emergencyFacilities, ...bloodFacilities].find((p) => p.id === id)),
};
