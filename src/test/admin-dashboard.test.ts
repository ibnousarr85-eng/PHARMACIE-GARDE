import { describe, expect, it } from "vitest";
import { summarizeDirectory } from "@/lib/admin-dashboard";

const row = (o: Partial<Parameters<typeof summarizeDirectory>[0][number]>) => ({ id: "x", name: "P", city: "Dakar", address: null, phone: null, habitual_hours: null, validation_status: "unverified", ...o });
describe("admin dashboard summary", () => {
  it("counts a listing as complete only with address, phone and habitual hours", () => {
    const s = summarizeDirectory([row({ address: "a", phone: "+221338230333", habitual_hours: "08h-22h" }), row({ address: "a", phone: "+221338230333" })]);
    expect(s.completeness).toBe(50);
    expect(s.reachable).toBe(100);
  });
  it("groups coverage by city", () => {
    const s = summarizeDirectory([row({}), row({}), row({ city: "Thiès" })]);
    expect(s.coverage[0]).toEqual({ city: "Dakar", count: 2, pct: 67 });
  });
});
