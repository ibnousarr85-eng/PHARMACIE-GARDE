import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminPharmacies } from "@/components/garde/AdminPharmacies";
const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mocks.rpc, from: () => {
  const query = { select: () => query, order: () => query, eq: () => query, or: () => query, ilike: () => query,
    range: async () => ({ data: [{ id: "fixture", name: "Pharmacie test non publiée", address: "Adresse test", city: "Dakar", commune: "Dakar", region: "Dakar", department: "Dakar", phone: "+221338230333", habitual_hours: "8h-23h", lat: 14.7, lng: -17.4, is_active: true, validation_status: "unverified" }], count: 1, error: null }), limit: async () => ({ data: [], error: null }) };
  return query;
} } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
function open() { mocks.rpc.mockResolvedValue({ data: [], error: null }); render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><AdminPharmacies /></QueryClientProvider>); }
describe("Admin pharmacy controls", () => {
  it("saves a complete edit through the restricted directory RPC", async () => {
    open(); fireEvent.click(await screen.findByRole("button", { name: "Modifier Pharmacie test non publiée" }));
    fireEvent.change(screen.getByLabelText("Téléphone", { exact: false }), { target: { value: "33 823 03 34" } });
    fireEvent.click(screen.getByRole("button", { name: /^Enregistrer$/ }));
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("admin_save_directory", expect.objectContaining({ p_id: "fixture", p_data: expect.objectContaining({ phone: "+221338230334", is_active: true }) })));
  });
  it("requires confirmation before a deletion reaches the server", async () => {
    open(); fireEvent.click(await screen.findByRole("button", { name: "Supprimer Pharmacie test non publiée" }));
    expect(mocks.rpc.mock.calls.filter(([name]) => name === "admin_delete_pharmacy")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: /^Annuler$/ }));
    expect(mocks.rpc.mock.calls.filter(([name]) => name === "admin_delete_pharmacy")).toHaveLength(0);
  });
});
