import { describe, it, expect } from "vitest";
import { calendarWeek, canReviewSwap, collectRows } from "@/lib/clinic-calendar";
describe("Clinic calendar", () => {
  it("requires both agreements before administrator review", () => {
    expect(
      canReviewSwap({
        status: "awaiting_acceptance",
        initiator_accepted_at: "2026-12-21T00:00:00Z",
        recipient_accepted_at: null,
      }),
    ).toBe(false);
    expect(
      canReviewSwap({
        status: "awaiting_admin",
        initiator_accepted_at: "2026-12-21T00:00:00Z",
        recipient_accepted_at: null,
      }),
    ).toBe(false);
    expect(
      canReviewSwap({
        status: "awaiting_admin",
        initiator_accepted_at: "2026-12-21T00:00:00Z",
        recipient_accepted_at: "2026-12-21T01:00:00Z",
      }),
    ).toBe(true);
    expect(
      canReviewSwap({
        status: "approved",
        initiator_accepted_at: "2026-12-21T00:00:00Z",
        recipient_accepted_at: "2026-12-21T01:00:00Z",
      }),
    ).toBe(false);
  });
  it("keeps a stable Senegal week across a year boundary", () => {
    expect(calendarWeek("2027-01-01")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
      "2027-01-04",
    ]);
  });
  it("continues after a short API page instead of hiding later shifts", async () => {
    const all = [1, 2, 3, 4, 5];
    const rows = await collectRows((from) =>
      Promise.resolve({ data: all.slice(from, from + 2), error: null, count: 5 }),
    );
    expect(rows).toEqual(all);
  });
});
