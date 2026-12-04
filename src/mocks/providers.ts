/**
 * DEMO DATA — every name below is fictional. Do not replace with real
 * hospitals or pharmacies unless a real partner has agreed (blueprint §15).
 */
import type { Doctor, EmergencyFacility, Provider } from "@/types/domain";
import { daysAgo, hoursFromNow } from "@/lib/time";

export const pharmacies: Provider[] = [
  { id: "ph-1", type: "pharmacy", name: "Shasthya Pharmacy — Mirpur 10", area: "Mirpur 10", address: "Road 3, Mirpur 10, Dhaka", phone: "+880 1700-000101", distanceKm: 0.8, verificationStatus: "verified", verifiedAt: daysAgo(40), openHours: "8 AM – 11 PM" },
  { id: "ph-2", type: "pharmacy", name: "Tamanna Pharmacy", area: "Mirpur 11", address: "Main Road, Mirpur 11, Dhaka", phone: "+880 1700-000102", distanceKm: 1.2, verificationStatus: "verified", verifiedAt: daysAgo(25), openHours: "Open 24h" },
  { id: "ph-3", type: "pharmacy", name: "Al-Madina Drug House", area: "Mirpur 2", address: "Section 2, Mirpur, Dhaka", phone: "+880 1700-000103", distanceKm: 1.9, verificationStatus: "verified", verifiedAt: daysAgo(60), openHours: "9 AM – 10 PM" },
  { id: "ph-4", type: "pharmacy", name: "Shefa Pharmacy", area: "Mirpur 1", address: "Mirpur 1, Dhaka", phone: "+880 1700-000104", distanceKm: 2.4, verificationStatus: "pending" },
  { id: "ph-5", type: "pharmacy", name: "Nirapod Medicine Corner", area: "Pallabi", address: "Pallabi, Dhaka", phone: "+880 1700-000105", distanceKm: 3.1, verificationStatus: "verified", verifiedAt: daysAgo(12), openHours: "8 AM – 12 AM" },
];

export const doctors: Doctor[] = [
  { id: "dr-1", type: "doctor", name: "Dr. Farzana Haque", specialty: "medicine", credentials: "MBBS, FCPS (Medicine)", clinic: "Mirpur Diagnostic Centre", area: "Mirpur 10", address: "Mirpur 10, Dhaka", phone: "+880 1700-000201", distanceKm: 0.9, verificationStatus: "verified", verifiedAt: daysAgo(30), consultationFee: 800, nextSlot: hoursFromNow(5), modes: ["in_person"] },
  { id: "dr-2", type: "doctor", name: "Dr. Tanvir Ahmed", specialty: "ent", credentials: "MBBS, MS (ENT)", clinic: "City Care Hospital, Mirpur 2", area: "Mirpur 2", address: "Mirpur 2, Dhaka", phone: "+880 1700-000202", distanceKm: 1.7, verificationStatus: "verified", verifiedAt: daysAgo(55), consultationFee: 700, nextSlot: hoursFromNow(20), modes: ["in_person"] },
  { id: "dr-3", type: "doctor", name: "Dr. Nusrat Jahan", specialty: "medicine", credentials: "MBBS, MD (Internal Medicine)", clinic: "Lakeview Clinic, Mirpur", area: "Mirpur 6", address: "Mirpur 6, Dhaka", phone: "+880 1700-000203", distanceKm: 2.2, verificationStatus: "verified", verifiedAt: daysAgo(14), consultationFee: 1000, nextSlot: hoursFromNow(52), modes: ["in_person", "video"] },
  { id: "dr-4", type: "doctor", name: "Dr. Sabrina Karim", specialty: "pediatrics", credentials: "MBBS, DCH (Pediatrics)", clinic: "Lakeview Clinic, Mirpur", area: "Mirpur 6", address: "Mirpur 6, Dhaka", phone: "+880 1700-000204", distanceKm: 2.2, verificationStatus: "pending", consultationFee: 900, nextSlot: hoursFromNow(26), modes: ["in_person"] },
  { id: "dr-5", type: "doctor", name: "Dr. Mahmudul Hasan", specialty: "cardiology", credentials: "MBBS, MD (Cardiology)", clinic: "Dhaka Heart Care Centre", area: "Mirpur 1", address: "Mirpur 1, Dhaka", phone: "+880 1700-000205", distanceKm: 3.4, verificationStatus: "verified", verifiedAt: daysAgo(80), consultationFee: 1200, nextSlot: hoursFromNow(30), modes: ["in_person"] },
  { id: "dr-6", type: "doctor", name: "Dr. Rumana Akter", specialty: "gynae", credentials: "MBBS, FCPS (Obs & Gynae)", clinic: "Mirpur Diagnostic Centre", area: "Mirpur 10", address: "Mirpur 10, Dhaka", phone: "+880 1700-000206", distanceKm: 0.9, verificationStatus: "verified", verifiedAt: daysAgo(21), consultationFee: 1000, nextSlot: hoursFromNow(8), modes: ["in_person", "video"] },
];

export const emergencyFacilities: EmergencyFacility[] = [
  { id: "hs-1", type: "hospital", name: "Mirpur General Hospital — Emergency", area: "Mirpur 1", address: "Mirpur 1, Dhaka", phone: "+880 1700-000301", distanceKm: 2.1, verificationStatus: "verified", open24h: true },
  { id: "hs-2", type: "hospital", name: "Dhaka Heart Care Centre — Emergency", area: "Mirpur 1", address: "Mirpur 1, Dhaka", phone: "+880 1700-000302", distanceKm: 3.4, verificationStatus: "verified", open24h: true },
  { id: "hs-3", type: "hospital", name: "City Care Hospital — Emergency", area: "Mirpur 2", address: "Mirpur 2, Dhaka", phone: "+880 1700-000303", distanceKm: 1.7, verificationStatus: "verified", open24h: true },
];

export const bloodFacilities: Provider[] = [
  { id: "bf-1", type: "blood_facility", name: "Mirpur Blood Centre", area: "Mirpur 1", address: "Mirpur 1, Dhaka", phone: "+880 1700-000401", distanceKm: 2.0, verificationStatus: "pending" },
  { id: "bf-2", type: "blood_facility", name: "Mirpur General Hospital — Transfusion Unit", area: "Mirpur 1", address: "Mirpur 1, Dhaka", phone: "+880 1700-000402", distanceKm: 2.1, verificationStatus: "verified", verifiedAt: daysAgo(33) },
  { id: "bf-3", type: "blood_facility", name: "Lifeline Blood Bank", area: "Pallabi", address: "Pallabi, Dhaka", phone: "+880 1700-000403", distanceKm: 3.0, verificationStatus: "verified", verifiedAt: daysAgo(18) },
];
