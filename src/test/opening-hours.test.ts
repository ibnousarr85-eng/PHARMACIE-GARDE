import { describe, expect, it } from "vitest";
import { dailyOpenNow } from "@/lib/opening-hours";
const at = (t: string) => new Date(`2026-12-09T${t}:00Z`);
describe("reliable opening display", () => {
  it("uses inclusive start and exclusive end", () => { expect(dailyOpenNow("8h-23h", at("08:00"))).toBe(true); expect(dailyOpenNow("8h-23h", at("23:00"))).toBe(false); });
  it("supports a night range", () => { expect(dailyOpenNow("20h-6h", at("02:00"))).toBe(true); expect(dailyOpenNow("20h-6h", at("12:00"))).toBe(false); });
  it("honours the midday break", () => { expect(dailyOpenNow("8h-12h / 15h-23h", at("13:00"))).toBe(false); expect(dailyOpenNow("8h-12h / 15h-23h", at("16:00"))).toBe(true); });
  it("reads round-the-clock schedules", () => expect(dailyOpenNow("24h/24", at("02:00"))).toBe(true));
  it("never guesses day-specific schedules", () => expect(dailyOpenNow("Lun-sam 8h-23h", at("10:00"))).toBeNull());
  it("refuses invalid times and incomplete evidence", () => { expect(dailyOpenNow("25h-28h", at("10:00"))).toBeNull(); expect(dailyOpenNow("8h-23h à confirmer", at("10:00"))).toBeNull(); expect(dailyOpenNow("8h-8h", at("10:00"))).toBeNull(); });
});
