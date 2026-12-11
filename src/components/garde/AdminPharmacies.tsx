import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Eye, Loader2, Pencil, Plus, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SearchInput } from "@/components/garde/SearchInput";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { geographicOptionsQuery } from "@/lib/pharmacies";
import { refreshPharmacyViews } from "@/lib/admin-pharmacies";
import { DirectoryEditor } from "@/components/garde/DirectoryEditor";
import { RotationEditor } from "@/components/garde/RotationEditor";
import { DirectoryCandidates } from "@/components/garde/DirectoryCandidates";
import { missingFields, show, WEEKDAYS } from "@/lib/admin-directory";

type Pharmacy = Tables<"pharmacies">;
const PAGE = 20;
const sel = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

export function AdminPharmacies() {
  const [text, setText] = useState(""); const [search, setSearch] = useState("");
  const [region, setRegion] = useState(""); const [dep, setDep] = useState(""); const [commune, setCommune] = useState("");
  const [complete, setComplete] = useState(""); const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Pharmacy | "new" | null>(null);
  const [viewing, setViewing] = useState<Pharmacy | null>(null);
  const [deleting, setDeleting] = useState<Pharmacy | null>(null);
  const client = useQueryClient();
  useEffect(() => { const t = setTimeout(() => { setSearch(text); setPage(0); }, 250); return () => clearTimeout(t); }, [text]);
  const options = useQuery(geographicOptionsQuery).data ?? [];
  const regions = [...new Set(options.map(o => o.region))].sort();
  const deps = [...new Set(options.filter(o => !region || o.region === region).map(o => o.department))].sort();
  const communes = [...new Set(options.filter(o => (!region || o.region === region) && (!dep || o.department === dep)).flatMap(o => o.city ? [o.city] : []))].sort((a, b) => a.localeCompare(b, "fr"));
  const list = useQuery({ queryKey: ["admin-pharmacies", search, region, dep, commune, complete, page], queryFn: async () => {
    let q = supabase.from("pharmacies").select("*", { count: "exact" }).order("name").order("id");
    const term = search.trim().replace(/[,()%_\\]/g, " ");
    if (term) q = q.ilike("name", `%${term}%`);
    if (region) q = q.eq("region", region); if (dep) q = q.eq("department", dep);
    if (commune) q = q.or(`city.eq.${commune},commune.eq.${commune}`);
    if (complete === "yes") q = q.not("address", "is", null).not("phone", "is", null).not("habitual_hours", "is", null).not("region", "is", null).not("department", "is", null);
    if (complete === "no") q = q.or("address.is.null,phone.is.null,habitual_hours.is.null,region.is.null,department.is.null");
    const { data, error, count } = await q.range(page * PAGE, page * PAGE + PAGE - 1);
    if (error) throw error; return { rows: data ?? [], total: count ?? 0 };
  }});
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.rpc("admin_delete_pharmacy", { p_id: id }); if (error) throw error; },
    onSuccess: async () => { setDeleting(null); await refreshPharmacyViews(client); toast.success("Pharmacie supprimée"); }, onError: (e: Error) => toast.error(e.message) });
  const reset = (f: () => void) => { f(); setPage(0); };
  const data = list.data; const pages = data ? Math.max(1, Math.ceil(data.total / PAGE)) : 1;
  return <section className="space-y-4">
    {data && <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Résultats de la recherche</p><p className="mt-2 text-3xl font-extrabold">{data.total}</p><p className="mt-1 text-xs text-muted-foreground">Toutes les pages, selon vos filtres</p></div><div className="rounded-2xl border border-success/20 bg-card p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Fiches complètes affichées</p><p className="mt-2 text-3xl font-extrabold text-success">{data.rows.filter(p => missingFields(p).length === 0).length}</p><p className="mt-1 text-xs text-muted-foreground">Sur les {data.rows.length} fiches de cette page</p></div><div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">À compléter sur cette page</p><p className="mt-2 text-3xl font-extrabold">{data.rows.filter(p => missingFields(p).length > 0).length}</p><p className="mt-1 text-xs text-muted-foreground">Ouvrez une fiche pour voir les champs manquants</p></div></div>}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">{data ? `${data.total} pharmacie(s)` : "Chargement…"}</p>
      <Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" />Ajouter une pharmacie</Button>
    </div>
    <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:grid-cols-5">
      <div className="md:col-span-5"><SearchInput aria-label="Rechercher par nom" placeholder="Rechercher une pharmacie par nom…" value={text} onChange={e => setText(e.target.value)} /></div>
      <select aria-label="Région" className={sel} value={region} onChange={e => reset(() => { setRegion(e.target.value); setDep(""); setCommune(""); })}><option value="">Toutes les régions</option>{regions.map(r => <option key={r}>{r}</option>)}</select>
      <select aria-label="Département" className={sel} value={dep} onChange={e => reset(() => { setDep(e.target.value); setCommune(""); })}><option value="">Tous les départements</option>{deps.map(r => <option key={r}>{r}</option>)}</select>
      <select aria-label="Commune" className={sel} value={commune} onChange={e => reset(() => setCommune(e.target.value))}><option value="">Toutes les communes</option>{communes.map(r => <option key={r}>{r}</option>)}</select>
      <select aria-label="Complétude" className={sel} value={complete} onChange={e => reset(() => setComplete(e.target.value))}><option value="">Toutes les fiches</option><option value="yes">Fiches complètes</option><option value="no">Informations manquantes</option></select>
      <Button variant="outline" onClick={() => { setText(""); reset(() => { setRegion(""); setDep(""); setCommune(""); setComplete(""); }); }}>Réinitialiser</Button>
    </div>
    {list.isError && <div role="alert" className="text-destructive">Impossible de charger les pharmacies. <Button variant="outline" onClick={() => list.refetch()}>Réessayer</Button></div>}
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
      {list.isPending ? <Loader2 className="mx-auto my-10 animate-spin text-primary" /> : data?.rows.length === 0 ? <p className="p-8 text-center text-muted-foreground">Aucune pharmacie trouvée.</p> :
      <Table><TableHeader><TableRow><TableHead>Pharmacie</TableHead><TableHead className="hidden lg:table-cell">Localisation</TableHead><TableHead className="hidden md:table-cell">Téléphone</TableHead><TableHead>Fiche</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>{data?.rows.map(p => { const miss = missingFields(p); return <TableRow key={p.id} className="animate-in fade-in">
          <TableCell className="max-w-[16rem]"><p className="truncate font-semibold">{p.name}</p><p className="truncate text-xs text-muted-foreground">{show(p.address)}</p>{!p.is_active && <Badge variant="outline" className="mt-1">Inactive</Badge>}</TableCell>
          <TableCell className="hidden text-sm lg:table-cell">{show(p.commune ?? p.city)}<br /><span className="text-xs text-muted-foreground">{show(p.department)} · {show(p.region)}</span></TableCell>
          <TableCell className="hidden whitespace-nowrap text-sm md:table-cell">{show(p.phone)}</TableCell>
          <TableCell>{miss.length === 0 ? <Badge className="gap-1 border-transparent bg-success-soft text-success hover:bg-success-soft"><CheckCircle2 className="h-3 w-3" />Fiche complète</Badge> : <Badge variant="outline" title={miss.join(", ")} className="gap-1 border-destructive/40 text-destructive"><TriangleAlert className="h-3 w-3" />Informations manquantes ({miss.length})</Badge>}</TableCell>
          <TableCell className="text-right"><div className="flex justify-end gap-1">
            <Button size="icon" variant="ghost" aria-label={`Voir ${p.name}`} onClick={() => setViewing(p)}><Eye className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" aria-label={`Modifier ${p.name}`} onClick={() => setEditing(p)}><Pencil className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" aria-label={`Supprimer ${p.name}`} className="text-destructive" onClick={() => setDeleting(p)}><Trash2 className="h-4 w-4" /></Button>
          </div></TableCell></TableRow>; })}</TableBody></Table>}
    </div>
    {data && data.total > PAGE && <div className="flex items-center justify-between gap-2">
      <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</Button>
      <span className="text-sm">Page {page + 1} / {pages}</span>
      <Button variant="outline" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Suivant</Button>
    </div>}
    <DirectoryCandidates />
    <Dialog open={editing != null} onOpenChange={o => !o && setEditing(null)}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>{editing === "new" ? "Ajouter une pharmacie" : "Modifier la fiche"}</DialogTitle></DialogHeader>
      {editing && <DirectoryEditor key={editing === "new" ? "new" : editing.id} pharmacy={editing === "new" ? undefined : editing} close={() => setEditing(null)} />}</DialogContent></Dialog>
    <Sheet open={viewing != null} onOpenChange={o => !o && setViewing(null)}><SheetContent className="w-full overflow-y-auto sm:max-w-lg">{viewing && <PharmacyDetail p={viewing} edit={() => { setEditing(viewing); setViewing(null); }} />}</SheetContent></Sheet>
    <AlertDialog open={deleting != null} onOpenChange={o => !o && setDeleting(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Supprimer « {deleting?.name} » ?</AlertDialogTitle><AlertDialogDescription>La fiche, ses stocks et ses rotations de garde seront définitivement supprimés de l’application. Cette action est irréversible.</AlertDialogDescription></AlertDialogHeader>
      <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={remove.isPending} onClick={e => { e.preventDefault(); if (deleting) remove.mutate(deleting.id); }}>Supprimer</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </section>;
}

function PharmacyDetail({ p, edit }: { p: Pharmacy; edit: () => void }) {
  const schedules = useQuery({ queryKey: ["duty-schedules", p.id], queryFn: async () => { const { data, error } = await supabase.from("pharmacy_duty_schedules").select("*").eq("pharmacy_id", p.id).order("weekday"); if (error) throw error; return data; } });
  const miss = missingFields(p);
  const rows: [string, string][] = [["Adresse", show(p.address)], ["Région", show(p.region)], ["Département", show(p.department)], ["Commune / ville", show(p.commune ?? p.city)], ["Quartier", show(p.locality)], ["Téléphone", show(p.phone)], ["Latitude", show(p.lat)], ["Longitude", show(p.lng)], ["Horaires habituels", show(p.habitual_hours)], ["Statut", p.is_active ? "Active" : "Inactive"], ["Source", show(p.information_source)]];
  return <div className="space-y-4">
    <SheetHeader><SheetTitle>{p.name}</SheetTitle></SheetHeader>
    {miss.length ? <p className="rounded-lg bg-destructive/10 p-3 text-sm">À compléter : {miss.join(", ")}</p> : <p className="rounded-lg bg-success-soft p-3 text-sm">Fiche complète</p>}
    <dl className="divide-y divide-border text-sm">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-2 py-2"><dt className="text-muted-foreground">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}</dl>
    <div><h3 className="font-bold">Jours habituels de garde</h3>{schedules.data?.length ? <ul className="mt-1 text-sm">{schedules.data.map(s => <li key={s.id}>{WEEKDAYS[s.weekday - 1]} : {s.start_time.slice(0, 5)} – {s.end_time.slice(0, 5)}{s.is_demo && " (démonstration)"}</li>)}</ul> : <p className="text-sm text-muted-foreground">Non renseigné</p>}</div>
    <RotationEditor pharmacyId={p.id} />
    <div className="flex flex-wrap gap-2"><Button onClick={edit}><Pencil className="h-4 w-4" />Modifier</Button><Button variant="outline" asChild><Link to="/pharmacies/$id" params={{ id: p.id }}>Voir la fiche publique</Link></Button></div>
  </div>;
}
