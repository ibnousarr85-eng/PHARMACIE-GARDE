import { describe, expect, it } from "vitest";
import { dutyStatus, isoWeek, missingFields, openNow, show } from "@/lib/admin-directory";

describe("admin directory rules", () => {
  it("flags every missing required field", () => {
    expect(missingFields({ address: null, phone: "+221338000000", habitual_hours: " ", region: "Dakar", department: null, city: "Dakar", commune: null, lat: 14.7, lng: -17.4 })).toEqual(["Adresse", "Département", "Horaires"]);
  });
  it("shows Non renseigné for empty values", () => { expect(show(null)).toBe("Non renseigné"); expect(show("")).toBe("Non renseigné"); });
  it("computes duty status with the existing active rule", () => {
    const at = Date.parse("2026-12-08T12:00:00Z");
    expect(dutyStatus({ starts_at: "2026-12-07T00:00:00Z", ends_at: "2026-12-14T00:00:00Z", validation_status: "source_checked" }, at)).toBe("current");
    expect(dutyStatus({ starts_at: "2026-12-14T00:00:00Z", ends_at: "2026-12-21T00:00:00Z", validation_status: "validated" }, at)).toBe("upcoming");
    expect(dutyStatus({ starts_at: "2026-11-14T00:00:00Z", ends_at: "2026-11-21T00:00:00Z", validation_status: "validated" }, at)).toBe("ended");
    expect(dutyStatus({ starts_at: "2026-12-07T00:00:00Z", ends_at: "2026-12-14T00:00:00Z", validation_status: "cancelled" }, at)).toBe("cancelled");
  });
  it("computes ISO weeks across years", () => { expect(isoWeek("2026-12-08T00:00:00Z").week).toBe(50); expect(isoWeek("2027-01-01T00:00:00Z")).toEqual({ year: 2026, week: 53 }); });
  it("reads open/closed only from readable hours", () => {
    expect(openNow("8h-23h", new Date("2026-12-08T10:00:00Z"))).toBe(true);
    expect(openNow("08h30 - 22h00", new Date("2026-12-08T22:30:00Z"))).toBe(false);
    expect(openNow("24h/24", new Date())).toBe(true);
    expect(openNow("Lun-sam 8h-23h, dim 10h-22h", new Date())).toBeNull();
  });
});
