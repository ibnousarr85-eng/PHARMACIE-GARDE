import { describe, expect, it } from "vitest";
import { supportRequestSchema } from "@/lib/support-requests";
const request = { category: "signalement", request_type: "Adresse incorrecte", requester_name: "Visiteur test", contact: "", description: "L’adresse doit être vérifiée.", pharmacy_id: null };
describe("public requests", () => {
  it("accepts a report with its matching type", () => expect(supportRequestSchema.safeParse(request).success).toBe(true));
  it("rejects a type from another category", () => expect(supportRequestSchema.safeParse({ ...request, category: "assistance" }).success).toBe(false));
  it("requires the requester name", () => expect(supportRequestSchema.safeParse({ ...request, requester_name: " " }).success).toBe(false));
  it("requires a meaningful description", () => expect(supportRequestSchema.safeParse({ ...request, description: "oui" }).success).toBe(false));
  it("refuses malformed pharmacy identifiers", () => expect(supportRequestSchema.safeParse({ ...request, pharmacy_id: "not-a-pharmacy" }).success).toBe(false));
});
