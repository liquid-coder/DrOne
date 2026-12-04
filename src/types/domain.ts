/**
 * Domain types shared by every module.
 * These mirror the blueprint's database tables (section 8) so the Round 2
 * API can return the same shapes and the UI will not need to change.
 */

export type Lang = "bn" | "en";
export type ISODate = string;

/** Text that is shown in both languages. */
export interface Bilingual {
  bn: string;
  en: string;
}

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

export type Role = "patient" | "pharmacy_staff" | "facility_staff" | "admin";

export interface UserProfile {
  id: string;
  displayName: string;
  phone: string;
  area: string;
  preferredLanguage: Lang;
  role: Role;
}

/* ------------------------------------------------------------------ */
/* Providers                                                           */
/* ------------------------------------------------------------------ */

export type ProviderType = "doctor" | "pharmacy" | "blood_facility" | "hospital";
export type VerificationStatus = "pending" | "verified" | "rejected";

export interface Provider {
  id: string;
  type: ProviderType;
  name: string;
  area: string;
  address: string;
  phone: string;
  distanceKm: number;
  verificationStatus: VerificationStatus;
  verifiedAt?: ISODate;
  openHours?: string;
}

export interface Doctor extends Provider {
  type: "doctor";
  specialty: Specialty;
  credentials: string;
  clinic: string;
  consultationFee: number;
  nextSlot?: ISODate;
  modes: ("in_person" | "video")[];
}

export type Specialty =
  | "medicine"
  | "ent"
  | "pediatrics"
  | "gynae"
  | "cardiology"
  | "dermatology"
  | "orthopedics";

export interface EmergencyFacility extends Provider {
  type: "hospital";
  open24h: boolean;
}

/* ------------------------------------------------------------------ */
/* Medicines                                                           */
/* ------------------------------------------------------------------ */

export interface Medicine {
  id: string;
  brandName: string;
  genericName: string;
  strength: string;
  dosageForm: "tablet" | "capsule" | "syrup" | "injection" | "inhaler";
  packSize: string;
  /** Alternate spellings / Bangla names used for search normalisation. */
  aliases: string[];
}

/**
 * Blueprint 4.2 stock states. "in_stock_confirmed" is only allowed when the
 * pharmacy confirmed recently (see STALE_AFTER_HOURS in lib/stock.ts).
 */
export type StockStatus =
  | "in_stock_confirmed"
  | "reported_in_stock"
  | "out_of_stock"
  | "unknown";

export interface InventoryReport {
  id: string;
  pharmacyId: string;
  medicineId: string;
  reportedStatus: "in_stock" | "out_of_stock";
  price?: number;
  updatedAt: ISODate;
}

/** What the UI shows for one pharmacy in a medicine search. */
export interface PharmacyAvailability {
  pharmacy: Provider;
  status: StockStatus;
  price?: number;
  updatedAt?: ISODate;
}

/* ------------------------------------------------------------------ */
/* Requests                                                            */
/* ------------------------------------------------------------------ */

export type MedicineRequestStatus = "pending" | "confirmed" | "declined" | "expired";

export interface MedicineRequest {
  id: string;
  userId: string;
  medicineId: string;
  pharmacyId: string;
  quantity: string;
  status: MedicineRequestStatus;
  requestedAt: ISODate;
  respondedAt?: ISODate;
  note?: string;
}

export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "O+" | "O-" | "AB+" | "AB-";
export type BloodComponent = "whole_blood" | "prbc" | "platelets" | "plasma";
export type Urgency = "routine" | "urgent" | "critical";
export type BloodRequestStatus =
  | "submitted"
  | "facility_responded"
  | "fulfilled"
  | "cancelled";

export interface FacilityResponse {
  facilityId: string;
  response: "accepted" | "declined" | "need_info";
  message: string;
  respondedAt: ISODate;
}

export interface BloodRequest {
  id: string;
  requesterId: string;
  patientRef: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  units: number;
  hospital: string;
  area: string;
  requiredBy: ISODate;
  urgency: Urgency;
  contactPhone: string;
  status: BloodRequestStatus;
  createdAt: ISODate;
  responses: FacilityResponse[];
}

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "rescheduled"
  | "cancelled"
  | "completed";

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  requestedSlot: ISODate;
  mode: "in_person" | "video";
  status: AppointmentStatus;
  createdAt: ISODate;
}

/* ------------------------------------------------------------------ */
/* Health wallet                                                       */
/* ------------------------------------------------------------------ */

export type RecordType =
  | "prescription"
  | "lab_report"
  | "imaging"
  | "discharge_summary"
  | "vaccination";

export interface HealthRecord {
  id: string;
  ownerId: string;
  type: RecordType;
  title: string;
  provider?: string;
  documentDate: ISODate;
  mimeType: string;
  sizeBytes: number;
  createdAt: ISODate;
}

export interface ShareGrant {
  id: string;
  ownerId: string;
  doctorId: string;
  recordIds: string[];
  purpose: string;
  expiresAt: ISODate;
  revokedAt?: ISODate;
  createdAt: ISODate;
}

export interface AccessLogEntry {
  id: string;
  recordId: string;
  actor: string;
  action: "viewed" | "downloaded" | "shared" | "revoked" | "uploaded";
  at: ISODate;
}

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

export interface VerificationApplication {
  id: string;
  providerId: string;
  providerName: string;
  providerType: ProviderType;
  summary: string;
  submittedAt: ISODate;
  status: VerificationStatus;
  checklist: { label: string; done: boolean }[];
  decidedBy?: string;
  decidedAt?: ISODate;
  decisionNote?: string;
}

/* ------------------------------------------------------------------ */
/* AI Navigator (blueprint 10.3 / 10.6)                                */
/* ------------------------------------------------------------------ */

export type Intent =
  | "emergency_concern"
  | "symptom_navigation"
  | "doctor_search"
  | "medicine_info"
  | "pharmacy_search"
  | "blood_request"
  | "appointment"
  | "record_help"
  | "general_health_education"
  | "unsupported_or_unclear";

export type RiskLevel = "routine" | "caution" | "urgent";

export interface SourceRef {
  sourceId: string;
  label: string;
}

export interface ProposedAction {
  type: "search_doctors" | "search_pharmacies" | "open_blood_request" | "open_records";
  label: string;
  /** Route the UI navigates to after the user confirms. */
  href: string;
}

/** Structured response contract — blueprint section 10.6. */
export interface AssistantReply {
  language: "bn" | "en" | "mixed";
  intent: Intent;
  riskLevel: RiskLevel;
  message: string;
  followUpQuestion: string | null;
  sources: SourceRef[];
  proposedAction: ProposedAction | null;
  disclaimerKey: "health_navigation" | "emergency";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  reply?: AssistantReply;
  at: ISODate;
}
