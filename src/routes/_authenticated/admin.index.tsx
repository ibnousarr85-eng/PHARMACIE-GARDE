import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Info, Loader2, Search } from "lucide-react";
import { z } from "zod";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { useState } from "react";
import { AdminTitle, Panel } from "@/components/garde/AdminTitle";
import { adminDashboardQuery } from "@/lib/admin-dashboard";

export const Route = createFileRoute("/_authenticated/admin/")({
  validateSearch: zodValidator(z.object({ days: fallback(z.number(), 1).default(1) })),
  head: () => ({ meta: [{ title: "Tableau de bord — Administration | GARDE" }, { name: "description", content: "Indicateurs, gardes et alertes des pharmacies." }, { property: "og:title", content: "Tableau de bord — GARDE" }, { property: "og:description", content: "Indicateurs, gardes et alertes des pharmacies." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

const COLORS = ["var(--primary)", "var(--foreground)", "var(--chart-2)", "var(--wave)", "var(--chart-1)", "var(--border)"];
const chip = { blue: "bg-secondary text-primary", green: "bg-success-soft text-success", amber: "bg-secondary text-foreground" };
const Chip = ({ tone, children }: { tone: keyof typeof chip; children: React.ReactNode }) => <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${chip[tone]}`}>{children}</span>;
const Section = ({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) => <section className="mt-8"><div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-lg font-bold text-foreground">{title}</h2>{note && <p className="text-sm text-muted-foreground">{note}</p>}</div>{children}</section>;
const ago = (iso: string) => { const h = Math.round((Date.now() - Date.parse(iso)) / 3600e3); return h < 1 ? "À l’instant" : h < 24 ? `Il y a ${h} h` : `Il y a ${Math.round(h / 24)} j`; };

function Kpi({ label, value, chipText, tone, note }: { label: string; value: string | number; chipText: string; tone: keyof typeof chip; note: string }) {
  return <Panel><p className="text-sm text-muted-foreground">{label}</p><p className="my-1 text-4xl font-extrabold text-foreground">{value}</p><Chip tone={tone}>{chipText}</Chip><p className="mt-2 text-xs text-muted-foreground">{note}</p></Panel>;
}

function Donut({ parts, total }: { parts: { pct: number }[]; total: number }) {
  let acc = 0;
  const grad = parts.map((p, i) => { const s = acc; acc += p.pct; return `${COLORS[i % COLORS.length]} ${s}% ${acc}%`; }).join(",");
  return <div className="relative h-36 w-36 shrink-0 rounded-full" style={{ background: `conic-gradient(${grad}${acc < 100 ? `,var(--border) ${acc}% 100%` : ""})` }}><div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-card"><span className="text-2xl font-extrabold">{total}</span><span className="text-xs text-muted-foreground">pharmacies</span></div></div>;
}

function Dashboard() {
  const search = Route.useSearch();
  const days = [1, 7, 30].includes(search.days) ? search.days : 1;
  const navigate = Route.useNavigate();
  const { data: d, isPending, error } = useQuery(adminDashboardQuery(days));
  const [q, setQ] = useState("");
  if (isPending) return <Loader2 className="mx-auto animate-spin text-primary" />;
  if (error || !d) return <p className="text-destructive">Impossible de charger le tableau de bord.</p>;
  const left = (iso: string) => Date.parse(iso) - Date.now();
  const in24 = d.expiring.filter((r) => left(r.ends_at) < 24 * 3600e3).length;
  const in48 = d.expiring.filter((r) => left(r.ends_at) < 48 * 3600e3).length;
  const maxStock = Math.max(d.total, 1);
  return <>
    <AdminTitle title="Tableau de bord" subtitle="Pilotez les gardes, la qualité des fiches et la couverture des pharmacies." />
    <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3"><Search className="h-4 w-4 text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une pharmacie…" aria-label="Rechercher une pharmacie" className="w-full bg-transparent text-sm outline-hidden" />{q.trim() && <Link to="/admin/pharmacies" className="shrink-0 text-sm font-semibold text-primary">Rechercher</Link>}</form>
    <div aria-label="Période des demandes" className="mt-3 flex flex-wrap gap-2">{([1, 7, 30] as const).map(n => <button key={n} aria-pressed={days === n} onClick={() => navigate({ search: { days: n } })} className={`rounded-full border px-4 py-2 text-sm font-semibold ${days === n ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-secondary"}`}>{n === 1 ? "Aujourd’hui" : `${n} jours`}</button>)}</div>
    <p className="mt-2 text-xs text-muted-foreground">Période appliquée aux demandes reçues : {days === 1 ? "aujourd’hui" : `les ${days} derniers jours`}. Gardes, catalogue et couverture : état actuel.</p>
    <p className="mt-3 flex items-center gap-2 rounded-xl border-l-4 border-primary bg-secondary/50 px-3 py-2 text-sm text-muted-foreground"><Info className="h-4 w-4 text-primary" />Données réelles, actualisées chaque minute depuis la base GARDE.</p>

    <Section title="Indicateurs clés" note="Calculés à partir de votre base de données">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Pharmacies actives" value={d.total} chipText={`${d.zones} villes couvertes`} tone="blue" note="Officines répertoriées" />
        <Kpi label="Actuellement de garde" value={d.onDuty} chipText="Gardes en cours" tone="green" note="Date de fin non dépassée" />
        <Kpi label="Taux de joignabilité" value={`${d.reachable} %`} chipText="Objectif 95 %" tone="amber" note="Fiches avec numéro exploitable" />
        <Kpi label="Demandes en attente" value={d.pendingCount} chipText={`${d.pendingItems.filter((p) => Date.now() - Date.parse(p.at) > 864e5).length} de plus de 24 h`} tone="amber" note="Inscriptions, modifications, signalements" />
      </div>
    </Section>

    <Section title="Gardes et couverture" note="Anticiper le renouvellement hebdomadaire">
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Rotations qui expirent bientôt">
          <div className="mb-3 flex gap-2 text-sm"><span className="rounded-full border px-3 py-1">Sous 24 h <b className="text-primary">{in24}</b></span><span className="rounded-full border px-3 py-1">Sous 48 h <b className="text-primary">{in48}</b></span></div>
          <ul className="divide-y divide-border text-sm">{d.expiring.slice(0, 3).map((r, i) => { const h = Math.max(0, Math.round(left(r.ends_at) / 3600e3)); return <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2"><div className="min-w-0"><p className="truncate font-medium">{r.name}</p><p className="text-xs text-muted-foreground">Fin de garde dans {h} h</p></div><Chip tone={h < 24 ? "amber" : "blue"}>{h < 24 ? "Moins de 24 h" : h < 48 ? "Moins de 48 h" : new Date(r.ends_at).toLocaleDateString("fr-FR")}</Chip></li>; })}{d.expiring.length === 0 && <li className="py-2 text-muted-foreground">Aucune garde en cours.</li>}</ul>
          <Link to="/admin/gardes" className="mt-3 block rounded-xl border border-primary py-2 text-center text-sm font-semibold text-primary">Planifier le renouvellement</Link>
        </Panel>
        <Panel title="Couverture géographique">
          <p className="-mt-2 mb-3 text-sm text-muted-foreground">Répartition des pharmacies par département</p>
          <div className="flex flex-col items-center gap-4 sm:flex-row"><Donut parts={d.departments} total={d.total} /><ul className="w-full divide-y divide-border text-sm">{d.departments.map((c, i) => <li key={c.label} className="flex justify-between py-1.5"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />{c.label}</span><b>{c.count} · {c.pct} %</b></li>)}</ul></div>
        </Panel>
      </div>
    </Section>

    <Section title="Qualité des fiches et demandes" note="Le point critique avant le lancement">
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Indice de complétude">
          <p className="text-4xl font-extrabold">{d.completeness} %</p><p className="mb-3 text-sm text-muted-foreground">des fiches ont nom, adresse, téléphone et horaires confirmés</p>
          {d.fields.map((f) => <div key={f.label} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-2 py-1 text-sm"><span>{f.label}</span><div className="h-2 rounded-full bg-secondary"><div className={`h-2 rounded-full ${f.pct < 60 ? "bg-chart-1" : "bg-primary"}`} style={{ width: `${f.pct}%` }} /></div><b className="text-right">{f.pct} %</b></div>)}
        </Panel>
        <Panel title="Demandes en attente">
          <ul className="divide-y divide-border text-sm">{d.pendingItems.map((p) => <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2"><div className="min-w-0"><p className="truncate">{p.label}</p><p className="text-xs text-muted-foreground">{ago(p.at)}</p></div><Link to="/admin/demandes" className="rounded-lg border border-primary px-3 py-1 text-xs font-semibold text-primary">Traiter</Link></li>)}{d.pendingItems.length === 0 && <li className="py-2 text-muted-foreground">Aucune demande en attente.</li>}</ul>
          <Link to="/admin/demandes" className="mt-3 block rounded-xl border border-primary py-2 text-center text-sm font-semibold text-primary">Voir toutes les demandes</Link>
        </Panel>
      </div>
    </Section>

    <Section title="Fiches à vérifier en priorité">
      <div className="grid gap-4 md:grid-cols-2">{d.toVerify.map((p) => <Panel key={p.id}><div className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2"><h3 className="truncate text-lg font-bold">{p.name}</h3><Chip tone="amber">À confirmer</Chip></div><p className="text-sm">{p.city?.trim() || "Ville non renseignée"}, Sénégal</p><p className="text-sm">Adresse : {p.address?.trim() || "non renseignée"}</p><p className="text-sm">Téléphone : {p.phone?.trim() || "non renseigné"}</p><Link to="/admin/pharmacies" className="mt-3 block rounded-xl bg-primary py-2 text-center text-sm font-semibold text-primary-foreground">Vérifier la fiche</Link><Link to="/pharmacies/$id" params={{ id: p.id }} className="mt-2 block rounded-xl border border-primary py-2 text-center text-sm font-semibold text-primary">Voir la fiche publique</Link></Panel>)}{d.toVerify.length === 0 && <p className="text-sm text-muted-foreground">Aucune fiche prioritaire.</p>}</div>
    </Section>

    <Section title="Catalogue et stocks" note="Le stock reste déclaratif : à confirmer auprès de la pharmacie">
      <div className="grid gap-4 md:grid-cols-2">
        <Panel><p className="text-sm text-muted-foreground">Médicaments enregistrés</p><p className="text-4xl font-extrabold">{d.medicines}</p><div className="mt-3 grid grid-cols-[8rem_1fr_auto] items-center gap-2 text-sm"><b>Officines avec stock déclaré</b><div className="h-2 rounded-full bg-secondary"><div className="h-2 rounded-full bg-primary/50" style={{ width: `${(d.stockedPharmacies / maxStock) * 100}%` }} /></div><b>{d.stockedPharmacies} / {d.total}</b></div></Panel>
        <Panel title="Médicaments les moins déclarés"><ul className="divide-y divide-border text-sm">{d.leastDeclared.map((m) => <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2"><div className="min-w-0"><p className="truncate">{m.name}</p><p className="text-xs text-muted-foreground">{m.count ? `Stock déclaré par ${m.count} officine${m.count > 1 ? "s" : ""}` : "Aucune officine n’a déclaré de stock"}</p></div><Chip tone={m.count ? "blue" : "amber"}>{m.count}</Chip></li>)}</ul></Panel>
      </div>
    </Section>

    <Section title="Phase 2 : usage de l’application" note="Nécessite un suivi des événements (clics, recherches)">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{["Utilisateurs actifs", "Conversion Appeler / Itinéraire", "Recherches sans résultat", "Heures de pic d’usage"].map((l) => <div key={l} className="rounded-3xl border border-dashed border-border bg-muted/40 p-5"><p className="text-sm text-muted-foreground">{l}</p><p className="my-2 text-2xl font-extrabold">—</p><Chip tone="blue">Suivi à activer</Chip></div>)}</div>
    </Section>
  </>;
}
