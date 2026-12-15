import { z } from "zod";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const medicineSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").max(150),
  dosage: z.string().trim().max(100), form: z.string().trim().max(100),
  package: z.string().trim().max(100), category: z.string().trim().max(100),
});
export type MedicineInput = z.infer<typeof medicineSchema>;
export const blankMedicine: MedicineInput = { name: "", dosage: "", form: "", package: "", category: "" };
export const medicinePayload = (input: MedicineInput) => {
  const v = medicineSchema.parse(input);
  return { name: v.name, dosage: v.dosage || null, form: v.form || null, package: v.package || null, category: v.category || null };
};
export const adminMedicinesQuery = (q: string, page: number) => queryOptions({
  queryKey: ["admin-medicines", q, page],
  queryFn: async () => {
    let request = supabase.from("medicines").select("id,name,dosage,form,package,category", { count: "exact" }).order("name").order("id");
    if (q.trim()) request = request.ilike("name", `%${q.trim().replace(/[%_]/g, "")}%`);
    const { data, count, error } = await request.range((page - 1) * 20, page * 20 - 1);
    if (error) throw error;
    return { rows: data ?? [], count: count ?? 0 };
  },
});
