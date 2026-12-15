import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type Row = { id: string; name: string; city: string | null; address: string | null; phone: string | null; habitual_hours: string | null; validation_status: string; department?: string | null };
const filled = (v: string | null) => !!v && v.trim() !== "";
const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

/** Pure summary so the dashboard figures stay testable. */
export function summarizeDirectory(rows: Row[]) {
  const total = rows.length;
  const byCity = new Map<string, number>();
  for (const r of rows) { const c = r.city?.trim() || "Non renseignée"; byCity.set(c, (byCity.get(c) ?? 0) + 1); }
  const cities = [...byCity.entries()].sort((a, b) => b[1] - a[1]);
  const top = cities.slice(0, 5).map(([city, count]) => ({ city, count, pct: pct(count, total) }));
  const others = total - top.reduce((s, c) => s + c.count, 0);
  const complete = rows.filter((r) => filled(r.address) && filled(r.phone) && filled(r.habitual_hours)).length;
  return {
    total, zones: cities.length,
    coverage: others > 0 ? [...top, { city: "Autres", count: others, pct: pct(others, total) }] : top,
    reachable: pct(rows.filter((r) => filled(r.phone)).length, total),
    completeness: pct(complete, total),
    fields: [
      { label: "Nom", pct: pct(rows.filter((r) => filled(r.name)).length, total) },
      { label: "Adresse", pct: pct(rows.filter((r) => filled(r.address)).length, total) },
      { label: "Téléphone", pct: pct(rows.filter((r) => filled(r.phone)).length, total) },
      { label: "Horaires confirmés", pct: pct(rows.filter((r) => filled(r.habitual_hours)).length, total) },
    ],
    toVerify: rows.filter((r) => r.validation_status === "unverified" && (!filled(r.phone) || !filled(r.address))).slice(0, 2),
  };
}

async function allPharmacies() {
  const rows: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from("pharmacies").select("id,name,city,department,address,phone,habitual_hours,validation_status").order("id").range(from, from + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

const byDepartment = (rows: Row[]) => {
  const m = new Map<string, number>();
  for (const r of rows) { const d = r.department?.trim() || "Non renseigné"; m.set(d, (m.get(d) ?? 0) + 1); }
  const all = [...m.entries()].sort((a, b) => b[1] - a[1]);
  const top = all.slice(0, 5).map(([label, count]) => ({ label, count, pct: pct(count, rows.length) }));
  const rest = rows.length - top.reduce((t, c) => t + c.count, 0);
  return rest > 0 ? [...top, { label: "Autres", count: rest, pct: pct(rest, rows.length) }] : top;
};

export function dashboardSince(days: number, now = new Date()) {
  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return start.toISOString();
}
export const adminDashboardQuery = (days = 1) => queryOptions({
  queryKey: ["admin-dashboard", days],
  refetchInterval: 60_000,
  queryFn: async () => {
    const now = new Date().toISOString();
    const since = dashboardSince(days);
    const [rows, rotations, requests, support, medicines, stock, supportList, medList] = await Promise.all([
      allPharmacies(),
      supabase.from("duty_rotations").select("id,ends_at,pharmacy:pharmacies(id,name,city)").in("validation_status", ["source_checked", "validated"]).lte("starts_at", now).gt("ends_at", now).order("ends_at"),
      supabase.from("pharmacy_requests").select("id,name,created_at,pharmacy_id,pharmacy:pharmacies(name)", { count: "exact" }).eq("status", "pending").gte("created_at", since).order("created_at").limit(3),
      supabase.from("support_requests").select("id", { count: "exact", head: true }).in("status", ["pending", "in_progress"]).gte("created_at", since),
      supabase.from("medicines").select("id", { count: "exact", head: true }),
      supabase.from("pharmacy_stock").select("pharmacy_id,medicine_id").gt("quantity", 0),
      supabase.from("support_requests").select("id,request_type,created_at,pharmacy:pharmacies(name)").in("status", ["pending", "in_progress"]).gte("created_at", since).order("created_at", { ascending: false }).limit(3),
      supabase.from("medicines").select("id,name,dosage").order("name").limit(1000),
    ]);
    for (const r of [rotations, requests, support, medicines, stock, supportList, medList]) if (r.error) throw r.error;
    const active = new Map<string, { name: string; city: string | null; ends_at: string }>();
    for (const r of rotations.data ?? []) if (r.pharmacy && !active.has(r.pharmacy.id)) active.set(r.pharmacy.id, { name: r.pharmacy.name, city: r.pharmacy.city, ends_at: r.ends_at });
    const perMed = new Map<string, Set<string>>();
    for (const s of stock.data ?? []) { const set = perMed.get(s.medicine_id) ?? new Set(); set.add(s.pharmacy_id); perMed.set(s.medicine_id, set); }
    const leastDeclared = (medList.data ?? []).map((m) => ({ id: m.id, name: [m.name, m.dosage].filter(Boolean).join(" "), count: perMed.get(m.id)?.size ?? 0 })).sort((a, b) => a.count - b.count).slice(0, 3);
    const pendingItems = [
      ...(requests.data ?? []).map((r) => ({ id: r.id, label: `Nouvelle inscription · ${r.pharmacy?.name ?? r.name ?? "Pharmacie"}`, at: r.created_at })),
      ...(supportList.data ?? []).map((r) => ({ id: r.id, label: `${r.request_type}${r.pharmacy?.name ? ` · ${r.pharmacy.name}` : ""}`, at: r.created_at })),
    ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 3);
    return {
      ...summarizeDirectory(rows),
      departments: byDepartment(rows),
      onDuty: active.size,
      expiring: [...active.values()],
      pendingCount: (requests.count ?? 0) + (support.count ?? 0),
      pending: requests.data ?? [],
      pendingItems,
      leastDeclared,
      medicines: medicines.count ?? 0,
      stockedPharmacies: new Set((stock.data ?? []).map((s) => s.pharmacy_id)).size,
    };
  },
});
