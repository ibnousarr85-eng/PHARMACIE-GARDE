import { describe, expect, it } from "vitest";
import { validateDirectory } from "@/components/garde/DirectoryEditor";
const fields = { name: "Test non publié", address: "Adresse test", region: "Dakar", department: "Dakar", commune: "Dakar", phone: "33 823 03 33", habitual_hours: "8h-23h", lat: "14.7", lng: "-17.4" };
describe("complete pharmacy form", () => {
  it("normalizes a valid Senegal telephone", () => expect(validateDirectory(fields).phone).toBe("+221338230333"));
  it("requires every mandatory field", () => { for (const key of Object.keys(fields)) expect(() => validateDirectory({ ...fields, [key]: "" })).toThrow(); });
  it("rejects coordinates outside Senegal", () => expect(() => validateDirectory({ ...fields, lat: "48.8" })).toThrow());
  it("rejects hours without a readable range", () => expect(() => validateDirectory({ ...fields, habitual_hours: "Sur demande" })).toThrow());
});
