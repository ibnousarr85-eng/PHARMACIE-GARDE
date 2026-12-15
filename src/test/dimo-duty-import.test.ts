import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { activeDuty } from "@/lib/duty";

type PublishedDuty = { source_url: string; city: string; start: string; end: string; hours: string };
type MatchedDuty = PublishedDuty & { existing: { id: string; slug: string; city: string } };
const published = JSON.parse(readFileSync("scripts/dimo-national-2026-12-15.json", "utf8")) as PublishedDuty[];
const matched = JSON.parse(readFileSync("scripts/dimo-matched-2026-12-15.json", "utf8")) as MatchedDuty[];
const unresolved = JSON.parse(readFileSync("scripts/dimo-unresolved-2026-12-15.json", "utf8")) as PublishedDuty[];
const sql = readFileSync("scripts/dimo-duty-2026-12-15.sql", "utf8");

describe("DIMO duty import of 15 December", () => {
  it("imports only source-backed, uniquely identified pharmacies", () => {
    expect(published).toHaveLength(121);
    expect(matched).toHaveLength(34);
    expect(unresolved).toHaveLength(87);
    expect(new Set(matched.map(row => row.existing.id)).size).toBe(34);
    for (const row of matched) {
      const { existing: _existing, ...source } = row;
      expect(published.find(item => item.source_url === row.source_url)).toEqual(source);
    }
  });
  it("excludes the Thiès Principale homonym from the Pikine import", () => {
    const url = "https://dimomed.com/structures-de-sante/pharmacie-principale/";
    expect(published.find(row => row.source_url === url)?.city).toBe("Thiès");
    expect(unresolved.some(row => row.source_url === url)).toBe(true);
    expect(matched.some(row => row.source_url === url)).toBe(false);
    expect(sql).not.toContain("5714d76b-d7b3-41cd-8c5f-facf7b837b67");
  });
  it("includes the last published day and expires at the next midnight", () => {
    for (const row of matched) {
      expect(row.start).toBe("15/12/2026");
      expect(row.end).toBe("22/12/2026");
    }
    const rotation = { starts_at: "2026-12-15T00:00:00Z", ends_at: "2026-12-23T00:00:00Z", validation_status: "source_checked" };
    expect(sql).toContain(rotation.starts_at);
    expect(sql).toContain(rotation.ends_at);
    expect(activeDuty([rotation], Date.parse("2026-12-22T23:59:59Z"))).toEqual(rotation);
    expect(activeDuty([rotation], Date.parse("2026-12-23T00:00:00Z"))).toBeNull();
  });
});