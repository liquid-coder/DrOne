import type { AccessLogEntry, Appointment, HealthRecord, ShareGrant, VerificationApplication } from "@/types/domain";
import type { AdminService, AppointmentService, RecordService } from "@/services/types";
import { doctors } from "@/mocks/providers";
import {
  DEMO_USER_ID,
  seedAccessLog,
  seedAppointments,
  seedRecords,
  seedShareGrants,
  seedVerifications,
} from "@/mocks/patient";
import { collection, newId, simulate } from "./db";

const appointments = collection<Appointment>("appointments", seedAppointments);
const records = collection<HealthRecord>("records", seedRecords);
const shares = collection<ShareGrant>("shareGrants", seedShareGrants);
const accessLog = collection<AccessLogEntry>("accessLog", seedAccessLog);
const applications = collection<VerificationApplication>("verifications", seedVerifications);

const now = () => new Date().toISOString();
const log = (recordId: string, action: AccessLogEntry["action"], actor = "You") =>
  accessLog.insert({ id: newId("al"), recordId, action, actor, at: now() });

export const mockAppointmentService: AppointmentService = {
  request({ doctorId, slot, mode }) {
    const appointment: Appointment = { id: newId("ap"), patientId: DEMO_USER_ID, doctorId, requestedSlot: slot, mode, status: "pending", createdAt: now() };
    return simulate(appointments.insert(appointment), 500);
  },
  listMine: () => simulate(appointments.all().filter((a) => a.patientId === DEMO_USER_ID)),
};

export const mockRecordService: RecordService = {
  list: () => simulate(records.all().filter((r) => r.ownerId === DEMO_USER_ID)),

  upload({ title, type, mimeType, sizeBytes, provider }) {
    // Round 1: only metadata is kept. The file never leaves the browser.
    const record: HealthRecord = { id: newId("rc"), ownerId: DEMO_USER_ID, type, title, provider, documentDate: now(), mimeType, sizeBytes, createdAt: now() };
    records.insert(record);
    log(record.id, "uploaded");
    return simulate(record, 700);
  },

  listShares: () => simulate(shares.all().filter((s) => s.ownerId === DEMO_USER_ID)),

  share({ doctorId, recordIds, purpose, days }) {
    const grant: ShareGrant = {
      id: newId("sg"),
      ownerId: DEMO_USER_ID,
      doctorId,
      recordIds,
      purpose,
      expiresAt: new Date(Date.now() + days * 86_400_000).toISOString(),
      createdAt: now(),
    };
    shares.insert(grant);
    const doctorName = doctors.find((d) => d.id === doctorId)?.name ?? "Doctor";
    recordIds.forEach((id) => log(id, "shared", `You → ${doctorName}`));
    return simulate(grant, 500);
  },

  revokeShare(grantId) {
    const grant = shares.update(grantId, { revokedAt: now() });
    grant.recordIds.forEach((id) => log(id, "revoked"));
    return simulate(grant);
  },

  accessLog: (recordId) =>
    simulate(accessLog.all().filter((e) => !recordId || e.recordId === recordId)),
};

export const mockAdminService: AdminService = {
  listApplications: () => simulate(applications.all()),
  decide(id, decision, note) {
    return simulate(applications.update(id, { status: decision, decisionNote: note, decidedBy: "Admin (demo)", decidedAt: now() }));
  },
};
