/** DEMO DATA — catalogue entries and stock reports for the prototype. */
import type { InventoryReport, Medicine } from "@/types/domain";
import { daysAgo, hoursAgo, minutesAgo } from "@/lib/time";

export const medicines: Medicine[] = [
  { id: "md-1", brandName: "Napa", genericName: "Paracetamol", strength: "500 mg", dosageForm: "tablet", packSize: "Strip of 10", aliases: ["napa", "নাপা", "paracetamol", "প্যারাসিটামল", "napa 500"] },
  { id: "md-2", brandName: "Napa Extra", genericName: "Paracetamol + Caffeine", strength: "500 mg + 65 mg", dosageForm: "tablet", packSize: "Strip of 10", aliases: ["napa extra", "নাপা এক্সট্রা"] },
  { id: "md-3", brandName: "Seclo", genericName: "Omeprazole", strength: "20 mg", dosageForm: "capsule", packSize: "Strip of 10", aliases: ["seclo", "সেকলো", "omeprazole", "ওমিপ্রাজল"] },
  { id: "md-4", brandName: "Monas", genericName: "Montelukast", strength: "10 mg", dosageForm: "tablet", packSize: "Strip of 10", aliases: ["monas", "মোনাস", "montelukast"] },
  { id: "md-5", brandName: "Fexo", genericName: "Fexofenadine", strength: "120 mg", dosageForm: "tablet", packSize: "Strip of 10", aliases: ["fexo", "ফেক্সো", "fexofenadine"] },
  { id: "md-6", brandName: "Azithrocin", genericName: "Azithromycin", strength: "500 mg", dosageForm: "tablet", packSize: "Strip of 3", aliases: ["azithrocin", "azithromycin", "অ্যাজিথ্রোমাইসিন"] },
  { id: "md-7", brandName: "Ventolin Inhaler", genericName: "Salbutamol", strength: "100 mcg/dose", dosageForm: "inhaler", packSize: "200 doses", aliases: ["ventolin", "salbutamol", "ভেন্টোলিন", "inhaler"] },
];

export const inventoryReports: InventoryReport[] = [
  { id: "inv-1", pharmacyId: "ph-1", medicineId: "md-1", reportedStatus: "in_stock", price: 12, updatedAt: minutesAgo(25) },
  { id: "inv-2", pharmacyId: "ph-2", medicineId: "md-1", reportedStatus: "in_stock", price: 12, updatedAt: daysAgo(2) },
  { id: "inv-3", pharmacyId: "ph-3", medicineId: "md-1", reportedStatus: "out_of_stock", updatedAt: hoursAgo(1) },
  { id: "inv-4", pharmacyId: "ph-5", medicineId: "md-1", reportedStatus: "in_stock", price: 13, updatedAt: hoursAgo(3) },
  { id: "inv-5", pharmacyId: "ph-1", medicineId: "md-3", reportedStatus: "in_stock", price: 70, updatedAt: hoursAgo(2) },
  { id: "inv-6", pharmacyId: "ph-2", medicineId: "md-3", reportedStatus: "out_of_stock", updatedAt: hoursAgo(6) },
  { id: "inv-7", pharmacyId: "ph-1", medicineId: "md-4", reportedStatus: "out_of_stock", updatedAt: hoursAgo(4) },
  { id: "inv-8", pharmacyId: "ph-5", medicineId: "md-4", reportedStatus: "in_stock", price: 160, updatedAt: minutesAgo(50) },
  { id: "inv-9", pharmacyId: "ph-2", medicineId: "md-5", reportedStatus: "in_stock", price: 90, updatedAt: daysAgo(4) },
  { id: "inv-10", pharmacyId: "ph-3", medicineId: "md-7", reportedStatus: "in_stock", price: 320, updatedAt: hoursAgo(5) },
];
