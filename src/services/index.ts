/**
 * The ONE place that chooses the data source.
 * Round 2: replace `mockServices` with `apiServices` (same interface).
 */
import type { Services } from "./types";
import { clearAll } from "./mock/db";
import { mockDoctorService, mockFacilityService } from "./mock/providers";
import { mockMedicineService } from "./mock/medicines";
import { mockBloodService } from "./mock/blood";
import { mockAdminService, mockAppointmentService, mockRecordService } from "./mock/patient";
import { mockAssistantService } from "./mock/assistant";

const mockServices: Services = {
  doctors: mockDoctorService,
  facilities: mockFacilityService,
  medicines: mockMedicineService,
  blood: mockBloodService,
  appointments: mockAppointmentService,
  records: mockRecordService,
  admin: mockAdminService,
  assistant: mockAssistantService,
  resetDemoData: clearAll,
};

export const services: Services = mockServices;
export * from "./types";
