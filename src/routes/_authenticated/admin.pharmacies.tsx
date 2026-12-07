import { createFileRoute } from "@tanstack/react-router";
import { AdminPharmacies } from "@/components/garde/AdminPharmacies";
import { AdminTitle } from "@/components/garde/AdminTitle";

export const Route = createFileRoute("/_authenticated/admin/pharmacies")({
  head: () => ({ meta: [{ title: "Pharmacies — Administration | GARDE" }, { name: "description", content: "Liste et fiches modifiables des pharmacies." }, { property: "og:title", content: "Pharmacies — Administration GARDE" }, { property: "og:description", content: "Liste et fiches modifiables des pharmacies." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <><AdminTitle title="Pharmacies" subtitle="Liste des pharmacies, fiche modifiable." /><AdminPharmacies /></>,
});
