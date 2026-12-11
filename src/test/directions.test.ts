import { describe, expect, it } from "vitest";
import { directionsHref } from "@/lib/format";
import { newPasswordSchema } from "@/lib/password-reset";
describe("Directions from the user's location", () => {
  it("sends the real origin and pharmacy destination to navigation", () => {
    const u = new URL(directionsHref(14.7, -17.4, { lat: 14.6, lng: -17.3 }));
    expect(u.searchParams.get("origin")).toBe("14.6,-17.3");
    expect(u.searchParams.get("destination")).toBe("14.7,-17.4");
    expect(u.searchParams.get("dir_action")).toBe("navigate");
  });
  it("does not invent an origin without location and preserves walking mode", () => {
    const u = new URL(directionsHref(14.7, -17.4, null, "walking"));
    expect(u.searchParams.has("origin")).toBe(false);
    expect(u.searchParams.get("travelmode")).toBe("walking");
  });
});
describe("New password validation", () => {
  it("rejects mismatched confirmations", () => { expect(newPasswordSchema.safeParse({ password: "test-only-long", confirmation: "different" }).success).toBe(false); });
  it("rejects short passwords", () => { expect(newPasswordSchema.safeParse({ password: "short", confirmation: "short" }).success).toBe(false); });
  it("accepts matching passwords with at least eight characters", () => { expect(newPasswordSchema.safeParse({ password: "test-only-long", confirmation: "test-only-long" }).success).toBe(true); });
});
