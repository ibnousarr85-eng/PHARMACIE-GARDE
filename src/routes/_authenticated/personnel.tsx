import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { AppShell, BackLink } from "@/components/garde/AppShell";
import { Panel } from "@/components/garde/AdminTitle";
import {
  CalendarBody,
  Choice,
  ClinicIntro,
  PageControls,
  useClinicAction,
} from "@/components/garde/ClinicCalendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clinicsQuery, membershipsQuery, calendarWeek } from "@/lib/clinic-calendar";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/personnel")({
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
        membershipsQuery(context.user.id, false, deps.membersPage),
      ),
    ]);
  },
  errorComponent: () => <p role="alert">Impossible de charger votre espace. Rechargez la page.</p>,
  notFoundComponent: () => <p>Espace introuvable.</p>,
  head: () => ({
    meta: [
      { title: "Personnel des cliniques — GARDE" },
      {
        name: "description",
        content:
          "Consultez vos nuits et proposez un échange validé par votre collègue et un administrateur.",
      },
      { property: "og:title", content: "Personnel des cliniques — GARDE" },
      { property: "og:description", content: "Planning interne et échanges de nuits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Personnel,
});
function Personnel() {
  const { user } = Route.useRouteContext();
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const action = useClinicAction();
  const [name, setName] = useState("");
  const [requestClinic, setRequestClinic] = useState("");
  const page = Math.max(1, Math.floor(s.page));
  const mp = Math.max(1, Math.floor(s.membersPage));
  const { data: clinics } = useSuspenseQuery(clinicsQuery(page, user.id));
  const { data: members } = useSuspenseQuery(membershipsQuery(user.id, false, mp));
  const approved = members.rows.filter((m) => m.status === "approved");
  const clinic = s.clinic || approved[0]?.clinic_id || "";
  const qc = useQueryClient();
  const logout = async () => {
    await qc.cancelQueries();
    qc.clear();
    const { error } = await supabase.auth.signOut();
    if (error) return;
    await navigate({ to: "/connexion-personnel", replace: true });
  };
  return (
    <AppShell>
      <div className="flex items-center justify-between gap-3">
        <BackLink to="/" />
        <Button variant="outline" onClick={logout}>
          Déconnexion du personnel
        </Button>
      </div>
      <h1 className="mt-4 text-3xl font-extrabold">Personnel des cliniques</h1>
      <p className="mb-5 text-sm text-muted-foreground">{user.email}</p>
      <ClinicIntro>
        Votre adhésion est vérifiée par un administrateur. Un échange nécessite votre accord, celui
        de votre collègue, puis la validation administrative. Les gardes publiques restent
        inchangées.
      </ClinicIntro>
      <Panel title="Rejoindre ma clinique">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            action.mutate(() =>
              supabase.rpc("request_clinic_membership", {
                p_clinic_id: requestClinic,
                p_name: name,
              }),
            );
          }}
        >
          <label className="text-sm font-semibold">
            Mon nom pour l’équipe
            <Input
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <Choice
            label="Clinique à rejoindre"
            value={requestClinic}
            onChange={setRequestClinic}
            items={clinics.rows.map((c) => ({ id: c.id, label: c.name }))}
          />
          <PageControls
            page={page}
            count={clinics.count}
            label="Cliniques"
            onPage={(page) => navigate({ search: { ...s, page } })}
          />
          <Button disabled={action.isPending || !requestClinic}>Demander mon adhésion</Button>
        </form>
        {clinics.count === 0 && (
          <p className="mt-3 text-sm">
            Aucune clinique configurée. Demandez à votre administrateur d’ajouter votre clinique.
          </p>
        )}
      </Panel>
      <Panel title="Mes adhésions" className="my-5">
        {members.rows.length === 0 && (
          <p className="text-sm">Vous n’avez pas encore demandé d’adhésion.</p>
        )}
        {members.rows.map((m) => (
          <p key={m.id} className="py-2 text-sm">
            {m.clinic?.name} ·{" "}
            {m.status === "approved"
              ? "Validée"
              : m.status === "pending"
                ? "En attente de validation"
                : "Refusée — contactez votre administrateur"}
          </p>
        ))}
        <PageControls
          page={mp}
          count={members.count}
          label="Adhésions"
          onPage={(membersPage) => navigate({ search: { ...s, membersPage } })}
        />
      </Panel>
      {approved.length > 0 && (
        <>
          <div className="mb-5">
            <Choice
              label="Mon calendrier"
              value={clinic}
              onChange={(clinic) => navigate({ search: { ...s, clinic, swapPage: 1 } })}
              items={approved.map((m) => ({
                id: m.clinic_id,
                label: m.clinic?.name ?? "Clinique",
              }))}
            />
          </div>
          <CalendarBody
            clinic={clinic}
            week={calendarWeek(s.week)[0] ?? ""}
            swapPage={Math.max(1, Math.floor(s.swapPage))}
            userId={user.id}
            admin={false}
            onWeek={(week) => navigate({ search: { ...s, week } })}
            onSwapPage={(swapPage) => navigate({ search: { ...s, swapPage } })}
          />
        </>
      )}
    </AppShell>
  );
}
