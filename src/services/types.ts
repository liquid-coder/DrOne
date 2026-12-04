/**
 * Service contracts. Pages and components talk ONLY to these interfaces
 * (via `services` from "@/services"), never to mocks or fetch() directly.
 *
 * Round 1: implemented by src/services/mock/* (localStorage + demo data).
 * Round 2: add src/services/api/* that calls /api/v1/* with the same
 * signatures, then switch the export in src/services/index.ts.
 */
import type {
  AccessLogEntry,
  Appointment,
  AssistantReply,
  BloodComponent,
  BloodGroup,
  BloodRequest,
  ChatMessage,
  Doctor,
  EmergencyFacility,
  HealthRecord,
  Medicine,
  MedicineRequest,
  PharmacyAvailability,
  Provider,
  RecordType,
  ShareGrant,
  Specialty,
  Urgency,
  VerificationApplication,
} from "@/types/domain";

export interface DoctorService {
  search(params: { query?: string; specialty?: Specialty | "all" }): Promise<Doctor[]>;
  getById(id: string): Promise<Doctor | undefined>;
}

export interface FacilityService {
  listEmergencyDepartments(): Promise<EmergencyFacility[]>;
  listBloodFacilities(): Promise<Provider[]>;
  getProvider(id: string): Promise<Provider | undefined>;
}

export interface MedicineService {
  search(query: string): Promise<Medicine[]>;
  /** Full catalogue (pharmacy inventory editor). */
  list(): Promise<Medicine[]>;
  getById(id: string): Promise<Medicine | undefined>;
  /** Pharmacies + derived stock status for one medicine, nearest first. */
  getAvailability(medicineId: string): Promise<PharmacyAvailability[]>;
  createRequest(input: { medicineId: string; pharmacyId: string; quantity: string }): Promise<MedicineRequest>;
  listMyRequests(): Promise<MedicineRequest[]>;
  /** Provider console: requests sent to one pharmacy. */
  listPharmacyRequests(pharmacyId: string): Promise<MedicineRequest[]>;
  respondToRequest(id: string, decision: "confirmed" | "declined", note?: string): Promise<MedicineRequest>;
  updateStock(input: { pharmacyId: string; medicineId: string; inStock: boolean; price?: number }): Promise<void>;
}

export interface CreateBloodRequestInput {
  patientRef: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  units: number;
  hospital: string;
  area: string;
  requiredBy: string;
  urgency: Urgency;
  contactPhone: string;
}

export interface BloodService {
  /** Throws DuplicateRequestError if an active identical request exists. */
  createRequest(input: CreateBloodRequestInput): Promise<BloodRequest>;
  listMyRequests(): Promise<BloodRequest[]>;
  getRequest(id: string): Promise<BloodRequest | undefined>;
  cancelRequest(id: string): Promise<BloodRequest>;
}

export interface AppointmentService {
  request(input: { doctorId: string; slot: string; mode: "in_person" | "video" }): Promise<Appointment>;
  listMine(): Promise<Appointment[]>;
}

export interface RecordService {
  list(): Promise<HealthRecord[]>;
  upload(input: { title: string; type: RecordType; fileName: string; mimeType: string; sizeBytes: number; provider?: string }): Promise<HealthRecord>;
  listShares(): Promise<ShareGrant[]>;
  share(input: { doctorId: string; recordIds: string[]; purpose: string; days: number }): Promise<ShareGrant>;
  revokeShare(grantId: string): Promise<ShareGrant>;
  accessLog(recordId?: string): Promise<AccessLogEntry[]>;
}

export interface AdminService {
  listApplications(): Promise<VerificationApplication[]>;
  decide(id: string, decision: "verified" | "rejected" | "pending", note?: string): Promise<VerificationApplication>;
}

export interface AssistantService {
  /**
   * One AI navigation turn. Round 1: local rule-based mock (Part 2).
   * Must run emergency screening BEFORE anything else.
   */
  send(text: string, history: ChatMessage[]): Promise<AssistantReply>;
}

export interface Services {
  doctors: DoctorService;
  facilities: FacilityService;
  medicines: MedicineService;
  blood: BloodService;
  appointments: AppointmentService;
  records: RecordService;
  admin: AdminService;
  assistant: AssistantService;
  /** Demo only: wipe localStorage back to seed data. */
  resetDemoData(): void;
}

export class DuplicateRequestError extends Error {
  constructor(public existingId: string) {
    super("An identical active request already exists.");
    this.name = "DuplicateRequestError";
  }
}
