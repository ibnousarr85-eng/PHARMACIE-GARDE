import { createFileRoute } from "@tanstack/react-router";
import { AdminPharmacies } from "@/components/garde/AdminPharmacies";
import { AdminTitle } from "@/components/garde/AdminTitle";
import { AdminPageGuide } from "@/components/garde/AdminPageGuide";

export const Route = createFileRoute("/_authenticated/admin/pharmacies")({
  head: () => ({ meta: [{ title: "Pharmacies — Administration | GARDE" }, { name: "description", content: "Liste et fiches modifiables des pharmacies." }, { property: "og:title", content: "Pharmacies — Administration GARDE" }, { property: "og:description", content: "Liste et fiches modifiables des pharmacies." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <><AdminTitle title="Pharmacies" subtitle="Un répertoire fiable, des fiches complètes et des informations utiles aux patients." /><AdminPageGuide title="Qualité du répertoire" description="Vérifiez les coordonnées et les horaires auprès de l’officine. Une information absente reste signalée : aucune donnée n’est inventée." steps={["Repérer les fiches à compléter avec les filtres géographiques et de complétude.", "Ouvrir la fiche, vérifier la source puis enregistrer les informations confirmées.", "Consulter la fiche publique pour retrouver les coordonnées, l’appel et l’itinéraire."]} /><AdminPharmacies /></>,
});
