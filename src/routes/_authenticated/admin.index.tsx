import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { AdminTitle, Panel } from "@/components/garde/AdminTitle";
import { adminDashboardQuery } from "@/lib/admin-dashboard";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [{ title: "Tableau de bord — Administration | GARDE" }, { name: "description", content: "Indicateurs, gardes et alertes des pharmacies." }, { property: "og:title", content: "Tableau de bord — GARDE" }, { property: "og:description", content: "Indicateurs, gardes et alertes des pharmacies." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

function Kpi({ label, value, note }: { label: string; value: string | number; note: string }) {
  return <Panel><p className="text-sm text-muted-foreground">{label}</p><p className="text-4xl font-extrabold text-foreground">{value}</p><p className="mt-1 text-xs text-muted-foreground">{note}</p></Panel>;
}

function Dashboard() {
  const { data: d, isPending, error } = useQuery(adminDashboardQuery);
  if (isPending) return <Loader2 className="mx-auto animate-spin text-primary" />;
  if (error || !d) return <p className="text-destructive">Impossible de charger le tableau de bord.</p>;
  const soon = d.expiring.filter((r) => Date.parse(r.ends_at) - Date.now() < 48 * 3600e3);
  return <>
    <AdminTitle title="Tableau de bord" subtitle="Pilotez les gardes, la qualité des fiches et la couverture des pharmacies." />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Kpi label="Pharmacies actives" value={d.total} note={`${d.zones} villes couvertes`} />
      <Kpi label="Actuellement de garde" value={d.onDuty} note="Date de fin non dépassée" />
      <Kpi label="Taux de joignabilité" value={`${d.reachable} %`} note="Fiches avec numéro" />
      <Kpi label="Demandes en attente" value={d.pendingCount} note="Utilisateurs et pharmaciens à traiter" />
    </div>
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      <Panel title="Rotations qui expirent bientôt">
        <p className="mb-2 text-sm text-muted-foreground">{soon.length} dans moins de 48 h</p>
        <ul className="divide-y divide-border text-sm">{d.expiring.slice(0, 4).map((r) => <li key={r.name} className="flex justify-between py-2"><span>{r.name}</span><span className="text-muted-foreground">{new Date(r.ends_at).toLocaleDateString("fr-FR")}</span></li>)}</ul>
        <Link to="/admin/gardes" className="mt-2 block text-sm font-semibold text-primary">Voir le planning →</Link>
      </Panel>
      <Panel title="Couverture géographique">
        {d.coverage.map((c) => <div key={c.city} className="flex justify-between py-1 text-sm"><span>{c.city}</span><span className="text-muted-foreground">{c.count} · {c.pct} %</span></div>)}
      </Panel>
      <Panel title={`Indice de complétude : ${d.completeness} %`}>
        {d.fields.map((f) => <div key={f.label} className="py-1 text-sm"><div className="flex justify-between"><span>{f.label}</span><span>{f.pct} %</span></div><div className="mt-1 h-2 rounded-full bg-secondary"><div className="h-2 rounded-full bg-primary" style={{ width: `${f.pct}%` }} /></div></div>)}
      </Panel>
      <Panel title="Catalogue et stocks">
        <p className="text-4xl font-extrabold text-foreground">{d.medicines}</p><p className="text-sm text-muted-foreground">médicaments enregistrés · {d.stockedPharmacies} officines avec stock réel déclaré</p>
        <Link to="/admin/demandes" className="mt-3 block text-sm font-semibold text-primary">Voir les demandes ({d.pendingCount}) →</Link>
      </Panel>
    </div>
  </>;
}
