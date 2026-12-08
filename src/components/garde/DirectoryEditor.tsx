import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { normalizeSenegalPhone, refreshPharmacyViews } from "@/lib/admin-pharmacies";

const FIELDS = { name: "Nom", address: "Adresse complète", region: "Région", department: "Département", commune: "Commune", city: "Ville", locality: "Quartier", phone: "Téléphone", habitual_hours: "Horaires habituels (ex. 8h-23h)", information_source: "Source de l’information", lat: "Latitude", lng: "Longitude" } as const;
const REQUIRED = ["name", "address", "region", "department", "commune", "phone", "habitual_hours", "lat", "lng"];

/** Validates a complete listing before it reaches the database (which re-checks). */
export function validateDirectory(v: Record<string, string>) {
  for (const k of REQUIRED) if (!v[k]?.trim()) throw new Error(`${FIELDS[k as keyof typeof FIELDS]} : champ obligatoire.`);
  const lat = Number(v["lat"]?.replace(",", ".")), lng = Number(v["lng"]?.replace(",", "."));
  if (!(lat >= 12 && lat <= 17) || !(lng >= -18 && lng <= -11)) throw new Error("Coordonnées GPS invalides (le point doit être au Sénégal).");
  if (!/\d{1,2}\s*h|24\s*h/i.test(v["habitual_hours"] ?? "")) throw new Error("Horaires invalides : indiquez des heures, par exemple « 8h-23h ».");
  return { ...v, lat: String(lat), lng: String(lng), phone: normalizeSenegalPhone(v["phone"] ?? "") };
}

export function DirectoryEditor({ pharmacy, close }: { pharmacy?: Tables<"pharmacies"> | undefined; close: () => void }) {
  const client = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({ name: pharmacy?.name ?? "", address: pharmacy?.address ?? "", city: pharmacy?.city ?? "", region: pharmacy?.region ?? "", department: pharmacy?.department ?? "", commune: pharmacy?.commune ?? pharmacy?.city ?? "", locality: pharmacy?.locality ?? "", phone: pharmacy?.phone ?? "", habitual_hours: pharmacy?.habitual_hours ?? "", information_source: pharmacy?.information_source ?? "", lat: String(pharmacy?.lat ?? ""), lng: String(pharmacy?.lng ?? ""), validation_status: pharmacy?.validation_status ?? "unverified" });
  const [active, setActive] = useState(pharmacy?.is_active ?? true);
  const save = useMutation({ mutationFn: async () => {
    const { error } = await supabase.rpc("admin_save_directory", { p_id: pharmacy?.id ?? "00000000-0000-0000-0000-000000000000", p_data: { ...validateDirectory(values), is_active: active } });
    if (error) throw error;
  }, onSuccess: async () => { await refreshPharmacyViews(client); close(); toast.success(pharmacy ? "Fiche mise à jour" : "Pharmacie ajoutée"); }, onError: (e: Error) => toast.error(e.message) });
  return <form className="space-y-4" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
    <div className="grid gap-3 sm:grid-cols-2">{Object.entries(FIELDS).map(([key, label]) => <label key={key} className="text-sm font-semibold">{label}{REQUIRED.includes(key) && <span className="text-destructive"> *</span>}<Input className="mt-1" required={REQUIRED.includes(key)} value={values[key] ?? ""} onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))} /></label>)}</div>
    <label className="block text-sm font-semibold">Validation<select className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3" value={values["validation_status"]} onChange={e => setValues(v => ({ ...v, validation_status: e.target.value }))}><option value="unverified">Non vérifié</option><option value="source_checked">Source consultée</option><option value="validated">Validé après contrôle</option></select></label>
    <label className="flex items-center justify-between rounded-lg border border-border p-3 text-sm font-semibold">Pharmacie active<Switch aria-label="Pharmacie active" checked={active} onCheckedChange={setActive} /></label>
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={close}>Annuler</Button><Button disabled={save.isPending}>Enregistrer</Button></div>
  </form>;
}
