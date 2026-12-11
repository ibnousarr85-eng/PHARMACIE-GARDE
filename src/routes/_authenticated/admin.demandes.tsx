import { createFileRoute } from "@tanstack/react-router";
import { AdminRequests } from "@/components/garde/AdminRequests";
import { AdminTitle } from "@/components/garde/AdminTitle";
import { AdminPageGuide } from "@/components/garde/AdminPageGuide";

export const Route = createFileRoute("/_authenticated/admin/demandes")({
  head: () => ({ meta: [{ title: "Demandes — Administration | GARDE" }, { name: "description", content: "Consulter et traiter les demandes des utilisateurs et des pharmaciens." }, { property: "og:title", content: "Demandes — Administration GARDE" }, { property: "og:description", content: "Consulter et traiter les demandes des utilisateurs et des pharmaciens." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <><AdminTitle title="Demandes" subtitle="Écoutez les utilisateurs, vérifiez les signalements et accompagnez les pharmaciens." /><AdminPageGuide title="De la demande à la décision" description="Chaque signalement conserve sa référence et sa description. Accepter une demande ne modifie pas automatiquement une pharmacie : vérifiez les faits avant toute correction." steps={["Sélectionner une catégorie et ouvrir la demande pour consulter les détails.", "Passer en cours de traitement et noter les vérifications effectuées.", "Accepter ou refuser avec une note, puis corriger la fiche si nécessaire."]} /><AdminRequests /></>,
});
