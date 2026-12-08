import { createFileRoute } from "@tanstack/react-router";
import { AdminTitle } from "@/components/garde/AdminTitle";
import { AdminDuties } from "@/components/garde/AdminDuties";

export const Route = createFileRoute("/_authenticated/admin/gardes")({
  head: () => ({ meta: [{ title: "Gardes — Administration | GARDE" }, { name: "description", content: "Rotations de garde, programmations et gardes exceptionnelles." }, { property: "og:title", content: "Gardes — Administration GARDE" }, { property: "og:description", content: "Rotations de garde et programmations." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <><AdminTitle title="Gardes" subtitle="Tableau des gardes, programmations habituelles et gardes exceptionnelles. Le statut « En cours » suit exactement la règle de l’espace public." /><AdminDuties /></>,
});
