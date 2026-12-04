import type { InventoryReport, MedicineRequest, PharmacyAvailability } from "@/types/domain";
import type { MedicineService } from "@/services/types";
import { inventoryReports, medicines } from "@/mocks/medicines";
import { pharmacies } from "@/mocks/providers";
import { DEMO_USER_ID, seedMedicineRequests } from "@/mocks/patient";
import { deriveStockStatus } from "@/lib/stock";
import { matches } from "@/lib/search";
import { collection, newId, simulate } from "./db";

const inventory = collection<InventoryReport>("inventory", () => inventoryReports);
const requests = collection<MedicineRequest>("medicineRequests", seedMedicineRequests);

export const mockMedicineService: MedicineService = {
  search(query) {
    const q = query.trim();
    if (!q) return simulate([]);
    return simulate(medicines.filter((m) => matches(q, [m.brandName, m.genericName, ...m.aliases])));
  },

  list: () => simulate(medicines),

  getById: (id) => simulate(medicines.find((m) => m.id === id)),

  getAvailability(medicineId) {
    const reports = inventory.all().filter((r) => r.medicineId === medicineId);
    const result: PharmacyAvailability[] = pharmacies
      .filter((p) => p.verificationStatus === "verified" || reports.some((r) => r.pharmacyId === p.id))
      .map((pharmacy) => {
        const report = reports.find((r) => r.pharmacyId === pharmacy.id);
        return { pharmacy, status: deriveStockStatus(report), price: report?.price, updatedAt: report?.updatedAt };
      })
      .sort((a, b) => a.pharmacy.distanceKm - b.pharmacy.distanceKm);
    return simulate(result);
  },

  createRequest({ medicineId, pharmacyId, quantity }) {
    const request: MedicineRequest = {
      id: newId("mr"),
      userId: DEMO_USER_ID,
      medicineId,
      pharmacyId,
      quantity,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    return simulate(requests.insert(request), 500);
  },

  listMyRequests: () => simulate(requests.all().filter((r) => r.userId === DEMO_USER_ID)),

  listPharmacyRequests: (pharmacyId) => simulate(requests.all().filter((r) => r.pharmacyId === pharmacyId)),

  respondToRequest(id, decision, note) {
    return simulate(requests.update(id, { status: decision, note, respondedAt: new Date().toISOString() }));
  },

  updateStock({ pharmacyId, medicineId, inStock, price }) {
    const existing = inventory.all().find((r) => r.pharmacyId === pharmacyId && r.medicineId === medicineId);
    const patch = { reportedStatus: inStock ? "in_stock" : "out_of_stock", price, updatedAt: new Date().toISOString() } as const;
    if (existing) inventory.update(existing.id, patch);
    else inventory.insert({ id: newId("inv"), pharmacyId, medicineId, ...patch });
    return simulate(undefined);
  },
};
