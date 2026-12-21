import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type ClinicShift = Tables<"clinic_shifts">;
export type ClinicSwap = Tables<"clinic_shift_swaps">;
export const swapLabels: Record<string, string> = {
  awaiting_acceptance: "Accord du collègue attendu",
  awaiting_admin: "Validation administrative attendue",
  approved: "Échange approuvé",
  rejected: "Échange refusé",
  cancelled: "Échange annulé",
};
export function calendarWeek(value = "", now = new Date()) {
  const candidate = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : now;
  const d = Number.isFinite(candidate.getTime()) ? candidate : now;
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  return Array.from({ length: 8 }, (_, i) =>
    new Date(start.getTime() + i * 86400000).toISOString().slice(0, 10),
  );
}
export function canReviewSwap(
  swap: Pick<ClinicSwap, "status" | "initiator_accepted_at" | "recipient_accepted_at">,
) {
  return (
    swap.status === "awaiting_admin" && !!swap.initiator_accepted_at && !!swap.recipient_accepted_at
  );
}
export const clinicTime = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Dakar",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
export const shiftLabel = (s: ClinicShift) =>
  `${clinicTime(s.starts_at)} → ${clinicTime(s.ends_at)}`;
export async function collectRows<T>(
  fetch: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: unknown; count: number | null }>,
) {
  const rows: T[] = [];
  for (;;) {
    const result = await fetch(rows.length, rows.length + 199);
    if (result.error) throw result.error;
    if (!result.data?.length) break;
    rows.push(...result.data);
    if (result.count !== null && rows.length >= result.count) break;
  }
  return rows;
}
export const clinicsQuery = (page: number, userId: string) =>
  queryOptions({
    queryKey: ["clinics", userId, page],
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from("clinics")
        .select("*", { count: "exact" })
        .order("name")
        .order("id")
        .range((page - 1) * 20, page * 20 - 1);
      if (error) throw error;
      return { rows: data ?? [], count: count ?? 0 };
    },
  });
export const calendarQuery = (clinic: string, week: string, page: number, userId: string) =>
  queryOptions({
    queryKey: ["clinic-calendar", userId, clinic, week, page],
    queryFn: async () => {
      const days = calendarWeek(week);
      const [members, shifts, swaps, info, links] = await Promise.all([
        collectRows<Tables<"clinic_members">>((a, b) =>
          supabase
            .from("clinic_members")
            .select("*", { count: "exact" })
            .eq("clinic_id", clinic)
            .order("display_name")
            .order("id")
            .range(a, b),
        ),
        collectRows<ClinicShift>((a, b) =>
          supabase
            .from("clinic_shifts")
            .select("*", { count: "exact" })
            .eq("clinic_id", clinic)
            .lt("starts_at", `${days[7]}T00:00:00Z`)
            .gt("ends_at", `${days[0]}T00:00:00Z`)
            .order("starts_at")
            .order("id")
            .range(a, b),
        ),
        supabase
          .from("clinic_shift_swaps")
          .select(
            "*,offered:clinic_shifts!clinic_shift_swaps_offered_shift_id_fkey(*),requested:clinic_shifts!clinic_shift_swaps_requested_shift_id_fkey(*)",
            { count: "exact" },
          )
          .eq("clinic_id", clinic)
          .order("created_at", { ascending: false })
          .order("id")
          .range((page - 1) * 20, page * 20 - 1),
        supabase.from("clinics").select("*").eq("id", clinic).single(),
        supabase
          .from("clinic_pharmacies")
          .select("pharmacy_id,pharmacy:pharmacies(name)")
          .eq("clinic_id", clinic),
      ]);
      for (const r of [swaps, info, links]) if (r.error) throw r.error;
      return {
        members,
        shifts,
        swaps: swaps.data ?? [],
        swapCount: swaps.count ?? 0,
        clinic: info.data!,
        links: links.data ?? [],
      };
    },
    enabled: !!clinic,
    refetchOnWindowFocus: true,
  });
export const membershipsQuery = (userId: string, admin = false, page = 1) =>
  queryOptions({
    queryKey: ["clinic-memberships", userId, admin, page],
    queryFn: async () => {
      let q = supabase
        .from("clinic_members")
        .select("*,clinic:clinics(name)", { count: "exact" })
        .order("created_at", { ascending: false })
        .order("id");
      q = admin ? q.eq("status", "pending") : q.eq("user_id", userId);
      const { data, error, count } = await q.range((page - 1) * 20, page * 20 - 1);
      if (error) throw error;
      return { rows: data ?? [], count: count ?? 0 };
    },
  });
export const notificationQuery = (userId: string, page: number) =>
  queryOptions({
    queryKey: ["pharmacy-notifications", userId, page],
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from("pharmacy_notifications")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .order("id")
        .range((page - 1) * 20, page * 20 - 1);
      if (error) throw error;
      return { rows: data ?? [], count: count ?? 0 };
    },
  });
