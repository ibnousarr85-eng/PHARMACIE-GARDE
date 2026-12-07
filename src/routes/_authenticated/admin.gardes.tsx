import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { AdminTitle, Panel } from "@/components/garde/AdminTitle";
import { adminDashboardQuery } from "@/lib/admin-dashboard";

export const Route = createFileRoute("/_authenticated/admin/gardes")({
  head: () => ({ meta: [{ title: "Gardes — Administration | GARDE" }, { name: "description", content: "Rotations de garde en cours et renouvellement." }, { property: "og:title", content: "Gardes — Administration GARDE" }, { property: "og:description", content: "Rotations de garde en cours et renouvellement." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Gardes,
});

function Gardes() {
  const { data, isPending } = useQuery(adminDashboardQuery);
  return <>
    <AdminTitle title="Gardes" subtitle="Rotations en cours (source DIMO, non confirmée SPPS/ARP). Modifiez une rotation depuis la fiche dans Pharmacies." />
    {isPending ? <Loader2 className="mx-auto animate-spin text-primary" /> : <Panel title={`${data?.onDuty ?? 0} pharmacies de garde`}>
      <ul className="divide-y divide-border">{data?.expiring.map((r) => <li key={r.name + r.ends_at} className="flex justify-between gap-3 py-2 text-sm">
        <span className="font-semibold text-foreground">{r.name} <span className="font-normal text-muted-foreground">{r.city}</span></span>
        <span className="text-muted-foreground">jusqu'au {new Date(r.ends_at).toLocaleDateString("fr-FR")}</span></li>)}</ul>
    </Panel>}
  </>;
}
