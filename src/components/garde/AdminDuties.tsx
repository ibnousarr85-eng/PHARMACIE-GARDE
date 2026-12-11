import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchInput } from "@/components/garde/SearchInput";
import { supabase } from "@/integrations/supabase/client";
import { refreshPharmacyViews } from "@/lib/admin-pharmacies";
import { validateRotation } from "@/lib/duty";
import { DUTY_STATUS_LABEL, dutyStatus, isoWeek, show, weekdayOf, WEEKDAYS, type DutyStatus } from "@/lib/admin-directory";

const sel = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
const PAGE = 25;
type Pharm = { id: string; name: string; address: string | null; phone: string | null; city: string | null };
type Rotation = { id: string; pharmacy_id: string; starts_at: string; ends_at: string; duty_hours: string | null; source: string; validation_status: string; kind: string; pharmacy: Pharm | null };
const fmt = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { timeZone: "UTC", day: "2-digit", month: "short", year: "numeric" });
const time = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { timeZone: "UTC", hour: "2-digit", minute: "2-digit" });
const STATUS_STYLE: Record<DutyStatus, string> = { current: "bg-success-soft text-success border-transparent", upcoming: "bg-secondary text-secondary-foreground border-transparent", ended: "bg-muted text-muted-foreground border-transparent", cancelled: "border-destructive/40 text-destructive" };

export function AdminDuties() {
  return <Tabs defaultValue="rotations"><TabsList><TabsTrigger value="rotations">Tableau des gardes</TabsTrigger><TabsTrigger value="habituels">Jours habituels</TabsTrigger></TabsList>
    <TabsContent value="rotations"><DutyTable /></TabsContent><TabsContent value="habituels"><Schedules /></TabsContent></Tabs>;
}

function DutyTable() {
  const client = useQueryClient();
  const [q, setQ] = useState(""); const [status, setStatus] = useState("current"); const [day, setDay] = useState(""); const [week, setWeek] = useState(""); const [kind, setKind] = useState(""); const [page, setPage] = useState(0);
  const [edit, setEdit] = useState<Rotation | "new" | null>(null); const [del, setDel] = useState<Rotation | null>(null);
  const list = useQuery({ queryKey: ["duty-rotations", "admin-all"], queryFn: async () => {
    const { data, error } = await supabase.from("duty_rotations").select("id,pharmacy_id,starts_at,ends_at,duty_hours,source,validation_status,kind,pharmacy:pharmacies(id,name,address,phone,city)").order("starts_at", { ascending: false }).limit(2000);
    if (error) throw error; return data as unknown as Rotation[];
  }, refetchInterval: 60_000 });
  const now = Date.now();
  const rows = useMemo(() => (list.data ?? []).map(r => ({ ...r, status: dutyStatus(r, now), wk: isoWeek(r.starts_at) })), [list.data, now]);
  const weeks = [...new Set(rows.map(r => `${r.wk.year}-S${String(r.wk.week).padStart(2, "0")}`))].sort().reverse();
  const filtered = rows.filter(r => (!q || r.pharmacy?.name.toLowerCase().includes(q.toLowerCase()) || r.pharmacy?.city?.toLowerCase().includes(q.toLowerCase()))
    && (!status || r.status === status) && (!kind || r.kind === kind) && (!week || `${r.wk.year}-S${String(r.wk.week).padStart(2, "0")}` === week)
    && (!day || coversWeekday(r.starts_at, r.ends_at, Number(day))));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE)); const shown = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.rpc("admin_delete_duty", { p_id: id }); if (error) throw error; },
    onSuccess: async () => { setDel(null); await refreshPharmacyViews(client); toast.success("Garde supprimée"); }, onError: (e: Error) => toast.error(e.message) });
  const counts = { current: rows.filter(r => r.status === "current").length, upcoming: rows.filter(r => r.status === "upcoming").length };
  return <section className="mt-4 space-y-4">
    {list.data && <div className="grid gap-3 sm:grid-cols-3">{[["En cours", counts.current, "Périodes selon la règle publique"], ["À venir", counts.upcoming, "Périodes programmées à anticiper"], ["Résultats filtrés", filtered.length, "Selon le jour, la semaine et le type sélectionnés"]].map(([label, count, note]) => <div key={label} className="rounded-2xl border border-border bg-card p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-extrabold text-primary">{count}</p><p className="mt-1 text-xs text-muted-foreground">{note}</p></div>)}</div>}
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{counts.current} garde(s) en cours · {counts.upcoming} à venir · {filtered.length} affichée(s)</p><Button onClick={() => setEdit("new")}><CalendarPlus className="h-4 w-4" />Programmer une garde</Button></div>
    <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:grid-cols-4">
      <div className="md:col-span-4"><SearchInput aria-label="Rechercher une garde" placeholder="Pharmacie ou ville…" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} /></div>
      <select aria-label="Statut" className={sel} value={status} onChange={e => { setStatus(e.target.value); setPage(0); }}><option value="">Tous les statuts</option>{Object.entries(DUTY_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <select aria-label="Jour" className={sel} value={day} onChange={e => { setDay(e.target.value); setPage(0); }}><option value="">Tous les jours</option>{WEEKDAYS.map((d, i) => <option key={d} value={i + 1}>{d}</option>)}</select>
      <select aria-label="Semaine" className={sel} value={week} onChange={e => { setWeek(e.target.value); setPage(0); }}><option value="">Toutes les semaines</option>{weeks.map(w => <option key={w}>{w}</option>)}</select>
      <select aria-label="Type" className={sel} value={kind} onChange={e => { setKind(e.target.value); setPage(0); }}><option value="">Régulières et exceptionnelles</option><option value="reguliere">Régulières</option><option value="exceptionnelle">Exceptionnelles</option></select>
    </div>
    {list.isError && <p role="alert" className="text-destructive">Impossible de charger les gardes.</p>}
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
      {list.isPending ? <Loader2 className="mx-auto my-10 animate-spin text-primary" /> : shown.length === 0 ? <p className="p-8 text-center text-muted-foreground">Aucune garde pour ces critères.</p> :
      <Table><TableHeader><TableRow><TableHead>Pharmacie</TableHead><TableHead className="hidden md:table-cell">Téléphone</TableHead><TableHead>Jour</TableHead><TableHead>Début</TableHead><TableHead>Fin</TableHead><TableHead className="hidden lg:table-cell">Semaine</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>{shown.map(r => <TableRow key={r.id}>
          <TableCell className="max-w-[14rem]"><p className="truncate font-semibold">{r.pharmacy?.name ?? "Pharmacie supprimée"}</p><p className="truncate text-xs text-muted-foreground">{show(r.pharmacy?.address)}</p><p className="mt-1 text-xs text-muted-foreground break-words">Source : {show(r.source)}</p>{r.kind === "exceptionnelle" && <Badge variant="outline" className="mt-1">Exceptionnelle</Badge>}</TableCell>
          <TableCell className="hidden whitespace-nowrap text-sm md:table-cell">{show(r.pharmacy?.phone)}</TableCell>
          <TableCell className="text-sm">{WEEKDAYS[weekdayOf(r.starts_at) - 1]}</TableCell>
          <TableCell className="whitespace-nowrap text-sm">{fmt(r.starts_at)}<br /><span className="text-xs text-muted-foreground">{time(r.starts_at)}</span></TableCell>
          <TableCell className="whitespace-nowrap text-sm">{fmt(r.ends_at)}<br /><span className="text-xs text-muted-foreground">{time(r.ends_at)}</span></TableCell>
          <TableCell className="hidden text-sm lg:table-cell">S{r.wk.week} {r.wk.year}</TableCell>
          <TableCell><Badge variant="outline" className={STATUS_STYLE[r.status]}>{DUTY_STATUS_LABEL[r.status]}</Badge></TableCell>
          <TableCell className="text-right"><div className="flex justify-end gap-1"><Button size="icon" variant="ghost" aria-label={`Modifier la garde ${r.pharmacy?.name ?? ""}`} onClick={() => setEdit(r)}><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="ghost" className="text-destructive" aria-label={`Supprimer la garde ${r.pharmacy?.name ?? ""}`} onClick={() => setDel(r)}><Trash2 className="h-4 w-4" /></Button></div></TableCell>
        </TableRow>)}</TableBody></Table>}
    </div>
    {filtered.length > PAGE && <div className="flex items-center justify-between"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</Button><span className="text-sm">Page {page + 1} / {pages}</span><Button variant="outline" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Suivant</Button></div>}
    <Dialog open={edit != null} onOpenChange={o => !o && setEdit(null)}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{edit === "new" ? "Programmer une garde" : "Modifier la garde"}</DialogTitle></DialogHeader>{edit && <DutyForm key={edit === "new" ? "new" : edit.id} rotation={edit === "new" ? null : edit} close={() => setEdit(null)} />}</DialogContent></Dialog>
    <AlertDialog open={del != null} onOpenChange={o => !o && setDel(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Supprimer cette garde ?</AlertDialogTitle><AlertDialogDescription>{del?.pharmacy?.name} — du {del && fmt(del.starts_at)} au {del && fmt(del.ends_at)}. Elle disparaîtra immédiatement de l’application publique.</AlertDialogDescription></AlertDialogHeader>
      <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={e => { e.preventDefault(); if (del) remove.mutate(del.id); }}>Supprimer</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </section>;
}

function coversWeekday(start: string, end: string, wd: number) {
  for (let t = Date.parse(start); t < Date.parse(end) && t < Date.parse(start) + 8 * 864e5; t += 864e5) if (weekdayOf(new Date(t).toISOString()) === wd) return true;
  return false;
}

export function PharmacyPicker({ value, onChange }: { value: Pharm | null; onChange: (p: Pharm) => void }) {
  const [term, setTerm] = useState("");
  const res = useQuery({ queryKey: ["pharmacy-picker", term], enabled: term.trim().length >= 2, queryFn: async () => { const { data, error } = await supabase.from("pharmacies").select("id,name,address,phone,city").ilike("name", `%${term.trim().replace(/[,()%_\\]/g, " ")}%`).order("name").limit(8); if (error) throw error; return data; } });
  if (value) return <div className="flex items-center justify-between rounded-md border border-border p-2 text-sm"><span><b>{value.name}</b> — {show(value.city)}</span><Button type="button" variant="ghost" size="sm" onClick={() => onChange(null as unknown as Pharm)}>Changer</Button></div>;
  return <div className="space-y-1"><Input aria-label="Pharmacie" placeholder="Tapez le nom de la pharmacie…" value={term} onChange={e => setTerm(e.target.value)} />
    {res.data?.map(p => <button type="button" key={p.id} className="block w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-secondary" onClick={() => onChange(p)}>{p.name} <span className="text-muted-foreground">— {show(p.city)}</span></button>)}</div>;
}

function DutyForm({ rotation, close }: { rotation: Rotation | null; close: () => void }) {
  const client = useQueryClient();
  const [pharm, setPharm] = useState<Pharm | null>(rotation?.pharmacy ?? null);
  const [starts, setStarts] = useState(rotation?.starts_at.slice(0, 16) ?? ""); const [ends, setEnds] = useState(rotation?.ends_at.slice(0, 16) ?? "");
  const [hours, setHours] = useState(rotation?.duty_hours ?? ""); const [source, setSource] = useState(rotation?.source ?? "");
  const [status, setStatus] = useState(rotation?.validation_status === "unverified" ? "source_checked" : rotation?.validation_status ?? "source_checked"); const [kind, setKind] = useState(rotation?.kind ?? "reguliere");
  const save = useMutation({ mutationFn: async () => {
    if (!pharm) throw new Error("Choisissez une pharmacie.");
    const v = validateRotation(source, `${starts}Z`, `${ends}Z`);
    const { error } = await supabase.rpc("admin_save_duty", { p_id: rotation?.id ?? "00000000-0000-0000-0000-000000000000", p_pharmacy_id: pharm.id, p_starts_at: v.p_starts_at, p_ends_at: v.p_ends_at, p_duty_hours: hours, p_source: v.p_source, p_status: status, p_kind: kind });
    if (error) throw error;
  }, onSuccess: async () => { await refreshPharmacyViews(client); close(); toast.success("Garde enregistrée"); }, onError: (e: Error) => toast.error(e.message) });
  return <form className="space-y-3" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
    <PharmacyPicker value={pharm} onChange={setPharm} />
    <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-semibold">Début (heure de Dakar)<Input type="datetime-local" required value={starts} onChange={e => setStarts(e.target.value)} /></label><label className="text-sm font-semibold">Fin (heure de Dakar)<Input type="datetime-local" required value={ends} onChange={e => setEnds(e.target.value)} /></label></div>
    <label className="block text-sm font-semibold">Horaires de garde<Input value={hours} onChange={e => setHours(e.target.value)} placeholder="ex. 20h-8h" /></label>
    <label className="block text-sm font-semibold">Source (publication)<Input required value={source} onChange={e => setSource(e.target.value)} placeholder="ex. DIMO Santé — rotation du 07/12" /></label>
    <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-semibold">Type<select className={sel} value={kind} onChange={e => setKind(e.target.value)}><option value="reguliere">Régulière</option><option value="exceptionnelle">Exceptionnelle</option></select></label>
      <label className="text-sm font-semibold">Validation<select className={sel} value={status} onChange={e => setStatus(e.target.value)}><option value="source_checked">Source consultée</option><option value="validated">Validée après contrôle</option><option value="cancelled">Annulée</option></select></label></div>
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={close}>Annuler</Button><Button disabled={save.isPending}>Enregistrer</Button></div>
  </form>;
}

type Schedule = { id: string; pharmacy_id: string; weekday: number; start_time: string; end_time: string; note: string | null; is_demo: boolean; pharmacy: Pharm | null };
function Schedules() {
  const client = useQueryClient();
  const [edit, setEdit] = useState<Schedule | "new" | null>(null);
  const list = useQuery({ queryKey: ["duty-schedules", "all"], queryFn: async () => { const { data, error } = await supabase.from("pharmacy_duty_schedules").select("*, pharmacy:pharmacies(id,name,address,phone,city)").order("weekday").order("start_time"); if (error) throw error; return data as unknown as Schedule[]; } });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from("pharmacy_duty_schedules").delete().eq("id", id); if (error) throw error; }, onSuccess: () => { client.invalidateQueries({ queryKey: ["duty-schedules"] }); toast.success("Programmation supprimée"); }, onError: (e: Error) => toast.error(e.message) });
  return <section className="mt-4 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="max-w-xl text-sm text-muted-foreground">Jours habituels de garde de chaque pharmacie. Ces programmations sont informatives : la garde du jour reste déterminée par les rotations publiées.</p><Button onClick={() => setEdit("new")}><Plus className="h-4 w-4" />Ajouter un jour habituel</Button></div>
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
      {list.isPending ? <Loader2 className="mx-auto my-10 animate-spin text-primary" /> : !list.data?.length ? <p className="p-8 text-center text-muted-foreground">Aucun jour habituel programmé.</p> :
      <Table><TableHeader><TableRow><TableHead>Pharmacie</TableHead><TableHead>Jour</TableHead><TableHead>Horaires</TableHead><TableHead className="hidden md:table-cell">Note</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>{list.data.map(s => <TableRow key={s.id}><TableCell className="font-semibold">{s.pharmacy?.name}{s.is_demo && <Badge variant="outline" className="ml-2">Démonstration</Badge>}</TableCell><TableCell>{WEEKDAYS[s.weekday - 1]}</TableCell><TableCell>{s.start_time.slice(0, 5)} – {s.end_time.slice(0, 5)}</TableCell><TableCell className="hidden text-sm md:table-cell">{show(s.note)}</TableCell>
          <TableCell className="text-right"><Button size="icon" variant="ghost" aria-label="Modifier" onClick={() => setEdit(s)}><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="ghost" className="text-destructive" aria-label="Supprimer" onClick={() => remove.mutate(s.id)}><Trash2 className="h-4 w-4" /></Button></TableCell></TableRow>)}</TableBody></Table>}
    </div>
    <Dialog open={edit != null} onOpenChange={o => !o && setEdit(null)}><DialogContent><DialogHeader><DialogTitle>{edit === "new" ? "Ajouter un jour habituel" : "Modifier le jour habituel"}</DialogTitle></DialogHeader>{edit && <ScheduleForm s={edit === "new" ? null : edit} close={() => setEdit(null)} />}</DialogContent></Dialog>
  </section>;
}

function ScheduleForm({ s, close }: { s: Schedule | null; close: () => void }) {
  const client = useQueryClient();
  const [pharm, setPharm] = useState<Pharm | null>(s?.pharmacy ?? null);
  const [weekday, setWeekday] = useState(String(s?.weekday ?? 1)); const [start, setStart] = useState(s?.start_time.slice(0, 5) ?? "20:00"); const [end, setEnd] = useState(s?.end_time.slice(0, 5) ?? "08:00");
  const [note, setNote] = useState(s?.note ?? ""); const [demo, setDemo] = useState(s?.is_demo ?? false);
  const save = useMutation({ mutationFn: async () => {
    if (!pharm) throw new Error("Choisissez une pharmacie.");
    const row = { pharmacy_id: pharm.id, weekday: Number(weekday), start_time: start, end_time: end, note: note.trim() || null, is_demo: demo };
    const { error } = s ? await supabase.from("pharmacy_duty_schedules").update(row).eq("id", s.id) : await supabase.from("pharmacy_duty_schedules").insert(row);
    if (error) throw error;
  }, onSuccess: () => { client.invalidateQueries({ queryKey: ["duty-schedules"] }); close(); toast.success("Programmation enregistrée"); }, onError: (e: Error) => toast.error(e.message) });
  return <form className="space-y-3" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
    <PharmacyPicker value={pharm} onChange={setPharm} />
    <label className="block text-sm font-semibold">Jour<select className={sel} value={weekday} onChange={e => setWeekday(e.target.value)}>{WEEKDAYS.map((d, i) => <option key={d} value={i + 1}>{d}</option>)}</select></label>
    <div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">Début<Input type="time" required value={start} onChange={e => setStart(e.target.value)} /></label><label className="text-sm font-semibold">Fin<Input type="time" required value={end} onChange={e => setEnd(e.target.value)} /></label></div>
    <label className="block text-sm font-semibold">Note<Input value={note} onChange={e => setNote(e.target.value)} placeholder="Source ou précision" /></label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={demo} onChange={e => setDemo(e.target.checked)} />Donnée de démonstration (fictive, non officielle)</label>
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={close}>Annuler</Button><Button disabled={save.isPending}>Enregistrer</Button></div>
  </form>;
}
