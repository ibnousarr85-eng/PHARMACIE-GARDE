import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { activeDuty } from "@/lib/duty";

type Publication = { source_url: string; start: string; end: string; hours: string };
type Match = Publication & { existing: { id: string; name: string; city: string; lat: number; lng: number } };
const read = (name: string) => JSON.parse(readFileSync(`scripts/dimo-${name}-2026-12-21.json`, "utf8"));
const published = read("national") as Publication[];
const matched = read("matched") as Match[];
const unresolved = read("unresolved") as Publication[];
const previous = JSON.parse(readFileSync("scripts/dimo-matched-2026-12-15.json", "utf8")) as Match[];
const sql = readFileSync("scripts/dimo-duty-2026-12-21.sql", "utf8");

describe("DIMO update of 21 December", () => {
  it("keeps only the 34 audited identities from 119 dated publications", () => {
    expect(published).toHaveLength(119);
    expect(matched).toHaveLength(34);
    expect(unresolved).toHaveLength(85);
    expect(new Set(matched.map(row => row.existing.id)).size).toBe(34);
    for (const row of matched) {
      const { existing, ...source } = row;
      expect(published.find(item => item.source_url === row.source_url)).toEqual(source);
      expect(previous.find(item => item.existing.id === existing.id)?.existing).toEqual(existing);
      expect(unresolved.some(item => item.source_url === row.source_url)).toBe(false);
      expect(row.start).toBe("21/12/2026");
      expect(row.end).toBe("28/12/2026");
    }
  });
  it("includes 28 December and expires at midnight on 29 December", () => {
    const rotation = { starts_at: "2026-12-21T00:00:00Z", ends_at: "2026-12-29T00:00:00Z", validation_status: "source_checked" };
    expect(sql).toContain(rotation.starts_at);
    expect(sql).toContain(rotation.ends_at);
    expect(activeDuty([rotation], Date.parse("2026-12-20T23:59:59Z"))).toBeNull();
    expect(activeDuty([rotation], Date.parse("2026-12-21T00:00:00Z"))).toEqual(rotation);
    expect(activeDuty([rotation], Date.parse("2026-12-28T23:59:59Z"))).toEqual(rotation);
    expect(activeDuty([rotation], Date.parse("2026-12-29T00:00:00Z"))).toBeNull();
  });
  it("retains history and chooses the newer rotation during the overlap", () => {
    const older = { starts_at: "2026-12-15T00:00:00Z", ends_at: "2026-12-23T00:00:00Z", validation_status: "source_checked" };
    const newer = { starts_at: "2026-12-21T00:00:00Z", ends_at: "2026-12-29T00:00:00Z", validation_status: "source_checked" };
    expect(activeDuty([older, newer], Date.parse("2026-12-22T12:00:00Z"))).toEqual(newer);
    expect(activeDuty([older, newer], Date.parse("2026-12-20T12:00:00Z"))).toEqual(older);
    expect(sql).toContain("ON CONFLICT (evidence_key) DO NOTHING");
    expect(sql).not.toMatch(/\b(UPDATE|DELETE|TRUNCATE)\b/i);
  });
});
