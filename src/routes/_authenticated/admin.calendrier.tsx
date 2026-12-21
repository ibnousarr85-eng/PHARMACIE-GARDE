import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { AdminTitle, Panel } from "@/components/garde/AdminTitle";
import {
  CalendarBody,
  Choice,
  ClinicIntro,
  PageControls,
  useClinicAction,
} from "@/components/garde/ClinicCalendar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { clinicsQuery, membershipsQuery, calendarWeek } from "@/lib/clinic-calendar";

export const Route = createFileRoute("/_authenticated/admin/calendrier")({
  validateSearch: zodValidator(
    z.object({
      clinic: fallback(z.string(), "").default(""),
      week: fallback(z.string(), "").default(""),
      page: fallback(z.number(), 1).default(1),
      membersPage: fallback(z.number(), 1).default(1),
      swapPage: fallback(z.number(), 1).default(1),
    }),
  ),
  loaderDeps: ({ search }) => ({
    page: Math.max(1, Math.floor(search.page)),
    membersPage: Math.max(1, Math.floor(search.membersPage)),
  }),
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(clinicsQuery(deps.page, context.user.id)),
      context.queryClient.ensureQueryData(
        membershipsQuery(context.user.id, true, deps.membersPage),
      ),
    ]);
  },
  errorComponent: () => <p role="alert">Impossible de charger le calendrier. Rechargez la page.</p>,
  notFoundComponent: () => <p>Calendrier introuvable.</p>,
  head: () => ({
    meta: [
      { title: "Calendrier des cliniques — Administration GARDE" },
      {
        name: "description",
        content: "Planning interne des nuits, adhésions et validation des échanges.",
      },
      { property: "og:title", content: "Calendrier des cliniques — GARDE" },
      {
        property: "og:description",
        content: "Nuits et échanges du personnel, distincts des gardes publiques.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CalendarAdmin,
});
function CalendarAdmin() {
  const s = Route.useSearch();
  const { user } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const action = useClinicAction();
  const page = Math.max(1, Math.floor(s.page));
  const membersPage = Math.max(1, Math.floor(s.membersPage));
  const swapPage = Math.max(1, Math.floor(s.swapPage));
  const { data: clinics } = useSuspenseQuery(clinicsQuery(page, user.id));
  const { data: members } = useSuspenseQuery(membershipsQuery(user.id, true, membersPage));
  const [name, setName] = useState("");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<{ id: string; name: string }[]>([]);
  const { data: pharmacies, error: pharmacyError } = useQuery({
    queryKey: ["clinic-pharmacy-search", q],
    enabled: q.trim().length >= 2,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pharmacies")
        .select("id,name,city")
        .eq("is_active", true)
        .ilike("name", `%${q.trim().replace(/[%_]/g, "")}%`)
        .order("name")
        .order("id")
        .limit(10);
      if (error) throw error;
      return data ?? [];
    },
  });
  const clinic = s.clinic || clinics.rows[0]?.id || "";
  return (
    <>
      <AdminTitle
        title="Calendrier des cliniques"
        subtitle="Organisez les nuits, validez les équipes et approuvez les échanges."
      />
      <ClinicIntro>
        Les deux personnes doivent accepter avant votre approbation. Les pharmacies liées sont
        ensuite prévenues dans GARDE. Ce calendrier ne modifie jamais les gardes DIMO.
      </ClinicIntro>
      <Panel title="Configurer une clinique">
        <p className="mb-3 text-sm text-muted-foreground">
          Ajoutez uniquement une clinique réelle. Liez les pharmacies qui doivent recevoir les
          notifications.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            action.mutate(
              () =>
                supabase.rpc("admin_create_clinic", {
                  p_name: name,
                  p_pharmacy_ids: selected.map((p) => p.id),
                }),
              {
                onSuccess: () => {
                  setName("");
                  setSelected([]);
                  setQ("");
                },
              },
            );
          }}
          className="space-y-3"
        >
          <label className="block text-sm font-semibold">
            Nom de la clinique
            <Input
              required
              minLength={2}
              maxLength={150}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block text-sm font-semibold">
            Rechercher une pharmacie destinataire
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Au moins deux caractères…"
            />
          </label>
          {pharmacyError && <p role="alert">Recherche des pharmacies impossible.</p>}
          <div className="flex flex-wrap gap-2">
            {pharmacies
              ?.filter((p) => !selected.some((x) => x.id === p.id))
              .map((p) => (
                <Button
                  key={p.id}
                  type="button"
                  variant="outline"
                  onClick={() => setSelected([...selected, { id: p.id, name: p.name }])}
                >
                  Lier {p.name} · {p.city ?? ""}
                </Button>
              ))}
          </div>
          {q.trim().length >= 2 && pharmacies?.length === 0 && (
            <p className="text-sm">Aucune pharmacie trouvée.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {selected.map((p) => (
              <Button
                key={p.id}
                type="button"
                variant="secondary"
                aria-label={`Retirer ${p.name}`}
                onClick={() => setSelected(selected.filter((x) => x.id !== p.id))}
              >
                {p.name} ×
              </Button>
            ))}
          </div>
          <Button type="submit" disabled={action.isPending}>
            Créer la clinique
          </Button>
        </form>
        <Link
          to="/connexion-personnel"
          className="mt-4 inline-block text-sm font-semibold text-primary"
        >
          Page de connexion du personnel →
        </Link>
      </Panel>
      <div className="my-5">
        <Choice
          label="Clinique du calendrier"
          value={clinic}
          onChange={(v) => navigate({ search: { ...s, clinic: v, swapPage: 1 } })}
          items={clinics.rows.map((c) => ({ id: c.id, label: c.name }))}
        />
        <PageControls
          page={page}
          count={clinics.count}
          label="Cliniques"
          onPage={(p) => navigate({ search: { ...s, page: p, clinic: "" } })}
        />
      </div>
      <Panel title="Adhésions à valider">
        <p className="mb-3 text-sm text-muted-foreground">
          Vérifiez l’identité du membre auprès de la clinique avant de lui donner accès au planning.
        </p>
        {members.rows.length === 0 && <p className="text-sm">Aucune adhésion en attente.</p>}
        {members.rows.map((m) => (
          <article
            key={m.id}
            className="flex flex-wrap items-center justify-between gap-3 border-b py-3"
          >
            <div>
              <p className="font-bold">{m.display_name}</p>
              <p className="text-sm">{m.clinic?.name}</p>
              <p className="text-xs text-muted-foreground">Identifiant du compte : {m.user_id}</p>
            </div>
            <div className="flex gap-2">
              <Button
                disabled={action.isPending}
                onClick={() =>
                  action.mutate(() =>
                    supabase.rpc("admin_review_clinic_member", { p_id: m.id, p_approve: true }),
                  )
                }
              >
                Valider {m.display_name}
              </Button>
              <Button
                disabled={action.isPending}
                variant="outline"
                onClick={() =>
                  action.mutate(() =>
                    supabase.rpc("admin_review_clinic_member", { p_id: m.id, p_approve: false }),
                  )
                }
              >
                Refuser {m.display_name}
              </Button>
            </div>
          </article>
        ))}
        <PageControls
          page={membersPage}
          count={members.count}
          label="Adhésions"
          onPage={(p) => navigate({ search: { ...s, membersPage: p } })}
        />
      </Panel>
      <div className="mt-5">
        <CalendarBody
          clinic={clinic}
          week={calendarWeek(s.week)[0] ?? ""}
          swapPage={swapPage}
          userId={user.id}
          admin
          onWeek={(week) => navigate({ search: { ...s, week } })}
          onSwapPage={(p) => navigate({ search: { ...s, swapPage: p } })}
        />
      </div>
    </>
  );
}
