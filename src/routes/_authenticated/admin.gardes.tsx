import { createFileRoute } from "@tanstack/react-router";
import { AdminTitle } from "@/components/garde/AdminTitle";
import { AdminDuties } from "@/components/garde/AdminDuties";
import { AdminPageGuide } from "@/components/garde/AdminPageGuide";

export const Route = createFileRoute("/_authenticated/admin/gardes")({
  head: () => ({ meta: [{ title: "Gardes — Administration | GARDE" }, { name: "description", content: "Rotations de garde, programmations et gardes exceptionnelles." }, { property: "og:title", content: "Gardes — Administration GARDE" }, { property: "og:description", content: "Rotations de garde et programmations." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <><AdminTitle title="Gardes" subtitle="Anticipez les rotations et consultez les périodes publiées, sans changer l’actualisation des gardes." /><AdminPageGuide title="Un planning traçable" description="Le statut « En cours » conserve la règle de l’espace public. Les jours habituels sont des informations distinctes : ils ne créent pas automatiquement une garde publiée." steps={["Consulter les gardes en cours, à venir ou terminées avec les filtres du planning.", "Programmer une période datée uniquement à partir d’une publication vérifiée.", "Mettre à jour ou supprimer une programmation volontairement ; la modification devient publique."]} /><AdminDuties /></>,
});
