import type { BloodRequest } from "@/types/domain";
import { DuplicateRequestError, type BloodService } from "@/services/types";
import { DEMO_USER_ID, seedBloodRequests } from "@/mocks/patient";
import { collection, newId, simulate } from "./db";

const requests = collection<BloodRequest>("bloodRequests", seedBloodRequests);

/** Seconds after which the demo pretends a verified facility replied. */
const DEMO_RESPONSE_AFTER_SECONDS = 20;

/**
 * Demo-only: simulate a facility reply so the status timeline moves during a
 * live pitch. In Round 2 replies come from facility staff via the API.
 */
function withSimulatedResponse(request: BloodRequest): BloodRequest {
  const ageSeconds = (Date.now() - new Date(request.createdAt).getTime()) / 1000;
  if (request.status !== "submitted" || ageSeconds < DEMO_RESPONSE_AFTER_SECONDS) return request;
  return requests.update(request.id, {
    status: "facility_responded",
    responses: [
      {
        facilityId: "bf-2",
        response: "accepted",
        message: "We can help. Please bring the patient's requisition form to the transfusion unit and call before coming.",
        respondedAt: new Date().toISOString(),
      },
    ],
  });
}

const isActive = (r: BloodRequest) => r.status === "submitted" || r.status === "facility_responded";

export const mockBloodService: BloodService = {
  createRequest(input) {
    const duplicate = requests
      .all()
      .find((r) => r.requesterId === DEMO_USER_ID && isActive(r) && r.bloodGroup === input.bloodGroup && r.hospital.trim().toLowerCase() === input.hospital.trim().toLowerCase());
    if (duplicate) return Promise.reject(new DuplicateRequestError(duplicate.id));

    const request: BloodRequest = {
      ...input,
      id: newId("br"),
      requesterId: DEMO_USER_ID,
      status: "submitted",
      createdAt: new Date().toISOString(),
      responses: [],
    };
    return simulate(requests.insert(request), 600);
  },

  listMyRequests: () =>
    simulate(requests.all().filter((r) => r.requesterId === DEMO_USER_ID).map(withSimulatedResponse)),

  getRequest(id) {
    const found = requests.find(id);
    return simulate(found ? withSimulatedResponse(found) : undefined);
  },

  cancelRequest: (id) => simulate(requests.update(id, { status: "cancelled" })),
};
