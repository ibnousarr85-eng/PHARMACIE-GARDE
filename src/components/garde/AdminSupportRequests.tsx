import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { REQUEST_CATEGORIES, REQUEST_STATUS_LABEL, requestRef, show } from "@/lib/admin-directory";

type Request = Tables<"support_requests"> & { pharmacy: { name: string } | null };
const sel = "h-11 rounded-xl border bg-background px-3 text-sm";
export function AdminSupportRequests() {
  const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [category, setCategory] = useState(""); const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Request | null>(null); const [note, setNote] = useState(""); const [nextStatus, setNextStatus] = useState("pending");
  const client = useQueryClient();
  const list = useQuery({ queryKey: ["admin-support-requests", search, status, category, page], refetchInterval: 30_000, queryFn: async () => {
    let q = supabase.from("support_requests").select("*, pharmacy:pharmacies(name)", { count: "exact" }).order("created_at", { ascending: false }).order("id");
    if (status) q = q.eq("status", status); if (category) q = q.eq("category", category);
    const term = search.trim().replace(/[,()%_\\]/g, " "); if (term) q = q.or(`requester_name.ilike.%${term}%,description.ilike.%${term}%,request_type.ilike.%${term}%`);
    const { data, error, count } = await q.range(page * 20, page * 20 + 19); if (error) throw error;
    return { rows: (data ?? []) as Request[], total: count ?? 0 };
  }});
  const save = useMutation({ mutationFn: async () => {
    if (!selected) throw new Error("Sélectionnez une demande.");
    const { data, error } = await supabase.from("support_requests").update({ status: nextStatus, admin_note: note.trim() || null }).eq("id", selected.id).select("id").single();
    if (error || !data) throw new Error("Traitement non enregistré. Vérifiez votre accès administrateur.");
  }, onSuccess: async () => { setSelected(null); await Promise.all([client.invalidateQueries({ queryKey: ["admin-support-requests"] }), client.invalidateQueries({ queryKey: ["admin-dashboard"] })]); toast.success("Traitement enregistré"); }, onError: (e: Error) => toast.error(e.message) });
  const totalPages = Math.max(1, Math.ceil((list.data?.total ?? 0) / 20));
  return <section className="space-y-4"><div className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-3"><Input aria-label="Rechercher les demandes" placeholder="Nom, description, type…" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} /><select aria-label="Statut des demandes" className={sel} value={status} onChange={e => { setStatus(e.target.value); setPage(0); }}><option value="">Tous les statuts</option>{Object.entries(REQUEST_STATUS_LABEL).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select><select aria-label="Catégorie des demandes" className={sel} value={category} onChange={e => { setCategory(e.target.value); setPage(0); }}><option value="">Toutes les catégories</option>{Object.entries(REQUEST_CATEGORIES).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
    {list.isPending ? <p>Chargement des demandes…</p> : list.isError ? <p role="alert">Impossible de charger les demandes. <Button variant="outline" onClick={() => list.refetch()}>Réessayer</Button></p> : <div className="overflow-hidden rounded-2xl border bg-card"><Table><TableHeader><TableRow><TableHead>Référence / date</TableHead><TableHead>Demande</TableHead><TableHead>Statut</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{list.data?.rows.map(r => <TableRow key={r.id}><TableCell>{requestRef(r.id)}<p className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString("fr-FR")}</p></TableCell><TableCell><p className="font-semibold">{r.request_type}</p><p className="text-xs text-muted-foreground">{r.requester_name} · {show(r.pharmacy?.name)}</p></TableCell><TableCell>{REQUEST_STATUS_LABEL[r.status as keyof typeof REQUEST_STATUS_LABEL] ?? show(r.status)}</TableCell><TableCell><Button variant="outline" onClick={() => { setSelected(r); setNote(r.admin_note ?? ""); setNextStatus(r.status); }}>Ouvrir</Button></TableCell></TableRow>)}{!list.data?.rows.length && <TableRow><TableCell colSpan={4} className="p-8 text-center">Aucune demande trouvée.</TableCell></TableRow>}</TableBody></Table></div>}
    <div className="flex items-center justify-between gap-2 text-sm"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</Button><span>{list.data?.total ?? 0} demandes · {page + 1}/{totalPages}</span><Button variant="outline" disabled={page + 1 >= totalPages} onClick={() => setPage(page + 1)}>Suivant</Button></div>
    <Dialog open={!!selected} onOpenChange={v => { if (!v) setSelected(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{selected ? requestRef(selected.id) : "Demande"}</DialogTitle></DialogHeader>{selected && <form className="space-y-4" onSubmit={e => { e.preventDefault(); save.mutate(); }}><p className="font-semibold">{selected.request_type}</p><dl className="space-y-2 text-sm"><div>Utilisateur : {selected.requester_name}</div><div>Contact : {show(selected.contact)}</div><div>Pharmacie : {show(selected.pharmacy?.name)}</div><div>Soumission : {new Date(selected.created_at).toLocaleString("fr-FR")}</div><div className="whitespace-pre-wrap rounded-xl bg-muted p-3">{selected.description}</div>{selected.proposed && <div className="whitespace-pre-wrap">{JSON.stringify(selected.proposed, null, 2)}</div>}<div>Dernier traitement : {selected.handled_at ? new Date(selected.handled_at).toLocaleString("fr-FR") : "Non renseigné"}</div></dl><label className="block text-sm font-semibold">Statut<select aria-label="Statut du traitement" className={`${sel} mt-1 w-full`} value={nextStatus} onChange={e => setNextStatus(e.target.value)}>{Object.entries(REQUEST_STATUS_LABEL).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></label><label className="block text-sm font-semibold">Note de traitement<textarea aria-label="Note de traitement" className="mt-1 w-full rounded-xl border bg-background p-3" rows={3} value={note} maxLength={2000} onChange={e => setNote(e.target.value)} /></label><p className="text-xs text-muted-foreground">L’acceptation enregistre le traitement ; les corrections de fiche sont effectuées dans Pharmacies après vérification.</p><Button type="submit" disabled={save.isPending}>{save.isPending ? "Enregistrement…" : "Enregistrer le traitement"}</Button></form>}</DialogContent></Dialog>
  </section>;
}
