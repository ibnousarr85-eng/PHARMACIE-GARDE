import { createFileRoute } from "@tanstack/react-router";
import { AdminRequests } from "@/components/garde/AdminRequests";
import { AdminTitle } from "@/components/garde/AdminTitle";

export const Route = createFileRoute("/_authenticated/admin/demandes")({
  head: () => ({ meta: [{ title: "Demandes — Administration | GARDE" }, { name: "description", content: "Accepter ou refuser les demandes des pharmaciens." }, { property: "og:title", content: "Demandes — Administration GARDE" }, { property: "og:description", content: "Accepter ou refuser les demandes des pharmaciens." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: () => <><AdminTitle title="Demandes" subtitle="Accepter ou refuser les demandes des pharmaciens." /><AdminRequests /></>,
});
