import { describe, it, expect } from "vitest";
import { blankMedicine, medicineSchema, medicinePayload } from "@/lib/admin-medicines";
import { dashboardSince } from "@/lib/admin-dashboard";
describe("catalogue administrateur", () => {
  it("refuses a missing name", () => expect(medicineSchema.safeParse(blankMedicine).success).toBe(false));
  it("stores absent optional information as null", () => expect(medicinePayload({ ...blankMedicine, name: " Paracétamol " })).toEqual({ name: "Paracétamol", dosage: null, form: null, package: null, category: null }));
});
describe("période des demandes (heure Sénégal)", () => {
  it("today starts at midnight UTC", () => expect(dashboardSince(1, new Date("2026-12-15T12:30:00Z"))).toBe("2026-12-15T00:00:00.000Z"));
  it("seven days includes today and six previous days", () => expect(dashboardSince(7, new Date("2026-01-03T12:30:00Z"))).toBe("2025-12-28T00:00:00.000Z"));
  it("thirty days crosses months", () => expect(dashboardSince(30, new Date("2026-12-15T12:30:00Z"))).toBe("2026-11-16T00:00:00.000Z"));
});
