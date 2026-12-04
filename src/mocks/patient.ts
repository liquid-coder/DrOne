/** DEMO DATA — seed records and requests for the demo patient. */
import type {
  AccessLogEntry,
  Appointment,
  BloodRequest,
  HealthRecord,
  MedicineRequest,
  ShareGrant,
  UserProfile,
  VerificationApplication,
} from "@/types/domain";
import { daysAgo, daysFromNow, hoursAgo, hoursFromNow, minutesAgo } from "@/lib/time";

export const DEMO_USER_ID = "u-demo";

export const demoUser: UserProfile = {
  id: DEMO_USER_ID,
  displayName: "Rahim Uddin",
  phone: "+880 1700-000000",
  area: "Mirpur, Dhaka",
  preferredLanguage: "bn",
  role: "patient",
};

export const seedMedicineRequests = (): MedicineRequest[] => [
  { id: "mr-1", userId: DEMO_USER_ID, medicineId: "md-1", pharmacyId: "ph-1", quantity: "2 strips", status: "confirmed", requestedAt: minutesAgo(20), respondedAt: minutesAgo(12), note: "Reserved for 2 hours." },
  { id: "mr-2", userId: "u-a31", medicineId: "md-1", pharmacyId: "ph-1", quantity: "2 strips", status: "pending", requestedAt: minutesAgo(2) },
  { id: "mr-3", userId: "u-b07", medicineId: "md-3", pharmacyId: "ph-1", quantity: "1 box", status: "pending", requestedAt: minutesAgo(14) },
];

export const seedBloodRequests = (): BloodRequest[] => [
  {
    id: "br-1", requesterId: DEMO_USER_ID, patientRef: "Father (58)", bloodGroup: "B+", component: "whole_blood", units: 2,
    hospital: "Mirpur General Hospital, Ward 5", area: "Mirpur 1", requiredBy: hoursFromNow(4), urgency: "urgent",
    contactPhone: "+880 1700-000000", status: "submitted", createdAt: minutesAgo(45), responses: [],
  },
];

export const seedAppointments = (): Appointment[] => [
  { id: "ap-1", patientId: DEMO_USER_ID, doctorId: "dr-1", requestedSlot: hoursFromNow(5), mode: "in_person", status: "pending", createdAt: hoursAgo(1) },
];

export const seedRecords = (): HealthRecord[] => [
  { id: "rc-1", ownerId: DEMO_USER_ID, type: "lab_report", title: "CBC Blood Test Report", provider: "Mirpur Diagnostic Centre", documentDate: daysAgo(6), mimeType: "application/pdf", sizeBytes: 412_000, createdAt: daysAgo(6) },
  { id: "rc-2", ownerId: DEMO_USER_ID, type: "prescription", title: "Prescription — Dr. Farzana Haque", provider: "Mirpur Diagnostic Centre", documentDate: daysAgo(2), mimeType: "image/jpeg", sizeBytes: 1_250_000, createdAt: daysAgo(2) },
  { id: "rc-3", ownerId: DEMO_USER_ID, type: "imaging", title: "Chest X-Ray Report", provider: "City Care Hospital", documentDate: daysAgo(50), mimeType: "application/pdf", sizeBytes: 820_000, createdAt: daysAgo(50) },
  { id: "rc-4", ownerId: DEMO_USER_ID, type: "vaccination", title: "COVID-19 Vaccination Card", documentDate: daysAgo(400), mimeType: "image/png", sizeBytes: 640_000, createdAt: daysAgo(90) },
];

export const seedShareGrants = (): ShareGrant[] => [
  { id: "sg-1", ownerId: DEMO_USER_ID, doctorId: "dr-1", recordIds: ["rc-1"], purpose: "Follow-up consultation", expiresAt: daysFromNow(6), createdAt: daysAgo(1) },
];

export const seedAccessLog = (): AccessLogEntry[] => [
  { id: "al-1", recordId: "rc-1", actor: "You", action: "uploaded", at: daysAgo(6) },
  { id: "al-2", recordId: "rc-1", actor: "You", action: "shared", at: daysAgo(1) },
  { id: "al-3", recordId: "rc-1", actor: "Dr. Farzana Haque", action: "viewed", at: hoursAgo(20) },
];

export const seedVerifications = (): VerificationApplication[] => [
  {
    id: "va-1", providerId: "dr-4", providerName: "Dr. Sabrina Karim", providerType: "doctor",
    summary: "Pediatrics · Lakeview Clinic, Mirpur", submittedAt: hoursAgo(9), status: "pending",
    checklist: [
      { label: "BMDC registration number submitted", done: true },
      { label: "Registration matched (manual check)", done: true },
      { label: "Clinic affiliation letter", done: true },
      { label: "Phone verified by call", done: false },
    ],
  },
  {
    id: "va-2", providerId: "ph-4", providerName: "Shefa Pharmacy", providerType: "pharmacy",
    summary: "Pharmacy · Mirpur 1", submittedAt: daysAgo(1), status: "pending",
    checklist: [
      { label: "Drug licence number submitted", done: true },
      { label: "Licence matched (manual check)", done: false },
      { label: "Owner identity checked", done: false },
      { label: "Phone verified by call", done: false },
    ],
  },
  {
    id: "va-3", providerId: "bf-1", providerName: "Mirpur Blood Centre", providerType: "blood_facility",
    summary: "Blood facility · Mirpur 1", submittedAt: daysAgo(2), status: "pending",
    checklist: [
      { label: "Facility licence submitted", done: true },
      { label: "Licence matched (manual check)", done: true },
      { label: "Responsible physician named", done: false },
      { label: "Phone verified by call", done: true },
    ],
  },
];
