import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pill, Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { AdminTitle, Panel } from "@/components/garde/AdminTitle";
import { AdminPageGuide } from "@/components/garde/AdminPageGuide";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { adminMedicinesQuery, blankMedicine, medicinePayload, medicineSchema, type MedicineInput } from "@/lib/admin-medicines";

export const Route = createFileRoute("/_authenticated/admin/medicaments")({
  validateSearch: zodValidator(z.object({ q: fallback(z.string(), "").default(""), page: fallback(z.number(), 1).default(1) })),
  head: () => ({ meta: [{ title: "Médicaments — Administration GARDE" }, { name: "description", content: "Gérez le catalogue de médicaments de GARDE." }, { property: "og:title", content: "Catalogue — GARDE" }, { property: "og:description", content: "Gestion du catalogue des médicaments." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Medicines,
});
function Medicines() {
  const { q, page: rawPage } = Route.useSearch();
  const page = Math.max(1, Math.floor(rawPage));
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const { data, isPending, error } = useQuery(adminMedicinesQuery(q, page));
  const [editor, setEditor] = useState<{ id: string | null; values: MedicineInput } | null>(null);
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);
  const [formError, setFormError] = useState("");
  const refresh = async () => { for (const key of ["admin-medicines", "admin-dashboard", "medicines", "medicine", "medicine-search", "medicine-stock", "med-pharmacies", "pharmacy-stock"]) await qc.invalidateQueries({ queryKey: [key] }); };
  const save = useMutation({ mutationFn: async () => {
    if (!editor) return;
    const payload = medicinePayload(editor.values);
    const request = editor.id ? supabase.from("medicines").update(payload).eq("id", editor.id) : supabase.from("medicines").insert(payload);
    const { data: rows, error } = await request.select("id");
    if (error) throw error;
    if (!rows?.length) throw new Error("Action non autorisée.");
  }, onSuccess: async () => { await refresh(); setEditor(null); toast.success("Médicament enregistré."); }, onError: () => setFormError("Enregistrement impossible. Vérifiez les informations et votre accès.") });
  const remove = useMutation({ mutationFn: async () => {
    if (!removing) return;
    const { data: rows, error } = await supabase.from("medicines").delete().eq("id", removing.id).select("id");
    if (error) throw error;
    if (!rows?.length) throw new Error("Action non autorisée.");
  }, onSuccess: async () => { await refresh(); setRemoving(null); toast.success("Médicament supprimé."); }, onError: () => toast.error("Suppression impossible : ce médicament peut être lié à un stock. Les stocks sont conservés.") });
  return <>
    <AdminTitle title="Médicaments" subtitle="Un catalogue cohérent, partagé avec les visiteurs et les pharmaciens." />
    <AdminPageGuide title="Gérer le catalogue, pas les stocks" description="Les quantités et les prix restent déclarés par chaque pharmacie. Un médicament lié à un stock ne peut pas être supprimé." steps={["Rechercher avant d’ajouter pour éviter les doublons", "Préciser le dosage, la forme et le conditionnement", "Vérifier la fiche publique après modification"]} />
    <Panel><div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><Pill className="text-primary" /><div><p className="text-2xl font-extrabold">{data?.count ?? "—"}</p><p className="text-sm text-muted-foreground">{q ? "médicaments trouvés" : "médicaments au catalogue"}</p></div></div><Button onClick={() => { setEditor({ id: null, values: { ...blankMedicine } }); setFormError(""); }}><Plus />Ajouter un médicament</Button></div></Panel>
    <label className="my-5 block text-sm font-semibold">Rechercher un médicament<input aria-label="Rechercher un médicament" value={q} onChange={e => navigate({ search: { q: e.target.value, page: 1 }, replace: true })} placeholder="Nom du médicament…" className="mt-2 w-full rounded-xl border bg-card px-4 py-3 font-normal" /></label>
    {isPending && <Loader2 className="animate-spin text-primary" />}{error && <p role="alert" className="text-destructive">Impossible de charger le catalogue.</p>}
    {data && <><div className="overflow-x-auto rounded-2xl border bg-card"><table className="w-full text-left text-sm"><thead className="bg-secondary text-foreground"><tr>{["Nom", "Dosage", "Forme", "Conditionnement", "Catégorie", "Actions"].map(label => <th key={label} className="p-4">{label}</th>)}</tr></thead><tbody>{data.rows.map(m => <tr key={m.id} className="border-t"><td className="p-4 font-bold"><Link to="/medicaments/$id" params={{ id: m.id }} className="text-primary">{m.name}</Link></td>{[m.dosage, m.form, m.package, m.category].map((v, i) => <td key={i} className="p-4">{v?.trim() || "Non renseigné"}</td>)}<td className="p-4"><div className="flex gap-2"><Button variant="outline" size="sm" aria-label={`Modifier ${m.name}`} onClick={() => { setEditor({ id: m.id, values: { name: m.name, dosage: m.dosage ?? "", form: m.form ?? "", package: m.package ?? "", category: m.category ?? "" } }); setFormError(""); }}><Pencil />Modifier</Button><Button variant="outline" size="sm" aria-label={`Supprimer ${m.name}`} onClick={() => setRemoving(m)}><Trash2 className="text-destructive" /></Button></div></td></tr>)}</tbody></table>{data.rows.length === 0 && <p className="p-6 text-center text-muted-foreground">Aucun médicament trouvé.</p>}</div><div className="mt-4 flex items-center justify-between gap-3"><Button variant="outline" disabled={page <= 1} onClick={() => navigate({ search: { q, page: page - 1 } })}>Précédent</Button><span className="text-sm">Page {page} / {Math.max(1, Math.ceil(data.count / 20))}</span><Button variant="outline" disabled={page * 20 >= data.count} onClick={() => navigate({ search: { q, page: page + 1 } })}>Suivant</Button></div></>}
    <Dialog open={!!editor} onOpenChange={open => !open && !save.isPending && setEditor(null)}><DialogContent><DialogTitle>{editor?.id ? "Modifier le médicament" : "Ajouter un médicament"}</DialogTitle><DialogDescription>Le nom est obligatoire. Ne renseignez que des informations vérifiées.</DialogDescription>{editor && <form onSubmit={e => { e.preventDefault(); const result = medicineSchema.safeParse(editor.values); if (!result.success) { setFormError(result.error.issues[0]?.message ?? "Vérifiez les champs."); return; } save.mutate(); }} className="space-y-3">{([['name', 'Nom'], ['dosage', 'Dosage'], ['form', 'Forme'], ['package', 'Conditionnement'], ['category', 'Catégorie']] as const).map(([key, label]) => <label key={key} className="block text-sm font-semibold">{label}<input required={key === 'name'} maxLength={key === 'name' ? 150 : 100} value={editor.values[key]} onChange={e => setEditor({ ...editor, values: { ...editor.values, [key]: e.target.value } })} className="mt-1 w-full rounded-xl border bg-background p-3 font-normal" /></label>)}{formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}<Button disabled={save.isPending} type="submit" className="w-full">{save.isPending ? "Enregistrement…" : "Enregistrer"}</Button></form>}</DialogContent></Dialog>
    <Dialog open={!!removing} onOpenChange={open => !open && !remove.isPending && setRemoving(null)}><DialogContent><DialogTitle>Supprimer le médicament ?</DialogTitle><DialogDescription>Supprimer « {removing?.name} » du catalogue est définitif. Si un stock est lié, la suppression sera refusée.</DialogDescription><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setRemoving(null)}>Annuler</Button><Button variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate()}>Confirmer la suppression</Button></div></DialogContent></Dialog>
  </>;
}
