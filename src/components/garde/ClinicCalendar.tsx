import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Panel } from "@/components/garde/AdminTitle";
import { supabase } from "@/integrations/supabase/client";
import {
  calendarQuery,
  calendarWeek,
  canReviewSwap,
  shiftLabel,
  swapLabels,
} from "@/lib/clinic-calendar";
import type { ReactNode } from "react";

export function Choice({
  label,
  value,
  onChange,
  items,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  items: { id: string; label: string }[];
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{label}</p>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="bg-card">
          <SelectValue placeholder="Choisir…" />
        </SelectTrigger>
        <SelectContent>
          {items.map((i) => (
            <SelectItem key={i.id} value={i.id}>
              {i.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
export function PageControls({
  page,
  count,
  onPage,
  label = "Page",
}: {
  page: number;
  count: number;
  onPage: (p: number) => void;
  label?: string;
}) {
  return (
    <div className="my-4 flex items-center justify-between gap-2">
      <Button
        variant="outline"
        aria-label={`${label} précédente`}
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Précédent
      </Button>
      <span className="text-sm">
        {label} {page} / {Math.max(1, Math.ceil(count / 20))}
      </span>
      <Button
        variant="outline"
        aria-label={`${label} suivante`}
        disabled={page * 20 >= count}
        onClick={() => onPage(page + 1)}
      >
        Suivant
      </Button>
    </div>
  );
}
export function useClinicAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (action: () => PromiseLike<{ error: unknown }>) => {
      const { error } = await action();
      if (error) throw error;
    },
    onSuccess: async () => {
      await Promise.all(
        ["clinic-calendar", "clinics", "clinic-memberships", "pharmacy-notifications"].map((key) =>
          qc.invalidateQueries({ queryKey: [key] }),
        ),
      );
      toast.success("Action enregistrée.");
    },
    onError: (e) =>
      toast.error(e.message || "Action impossible. Vérifiez votre accès et les dates."),
  });
}
export function CalendarBody({
  clinic,
  week,
  swapPage,
  userId,
  admin,
  onWeek,
  onSwapPage,
}: {
  clinic: string;
  week: string;
  swapPage: number;
  userId: string;
  admin: boolean;
  onWeek: (w: string) => void;
  onSwapPage: (p: number) => void;
}) {
  const { data, isPending, error, refetch } = useQuery(
    calendarQuery(clinic, week, swapPage, userId),
  );
  const action = useClinicAction();
  const [member, setMember] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [offered, setOffered] = useState("");
  const [requested, setRequested] = useState("");
  const days = calendarWeek(week);
  if (!clinic)
    return (
      <Panel>
        <p>Sélectionnez une clinique pour afficher son calendrier.</p>
      </Panel>
    );
  if (isPending) return <p role="status">Chargement du planning…</p>;
  if (error || !data)
    return (
      <Panel>
        <p role="alert">Planning inaccessible. Vérifiez votre adhésion à cette clinique.</p>
        <Button onClick={() => refetch()}>Réessayer</Button>
      </Panel>
    );
  const names = new Map(data.members.map((m) => [m.id, m.display_name]));
  const mine = data.members
    .filter((m) => m.user_id === userId && m.status === "approved")
    .map((m) => m.id);
  const future = data.shifts.filter((s) => Date.parse(s.starts_at) > Date.now());
  const owned = future.filter((s) => mine.includes(s.member_id));
  const available = future.filter((s) => !mine.includes(s.member_id));
  const change = (step: number) =>
    onWeek(
      new Date(Date.parse(`${days[0]}T00:00:00Z`) + step * 7 * 86400000).toISOString().slice(0, 10),
    );
  return (
    <div className="space-y-5">
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">{data.clinic.name}</h2>
            <p className="text-sm text-muted-foreground">
              Heures du Sénégal · Planning interne, distinct des gardes DIMO.
            </p>
          </div>
          <Button variant="outline" onClick={() => refetch()}>
            Actualiser le planning
          </Button>
        </div>
        <p className="mt-3 text-sm">
          {data.links.length
            ? `Pharmacies notifiées après approbation : ${data.links.map((l) => l.pharmacy?.name ?? "Pharmacie").join(", ")}`
            : "Aucune pharmacie liée : aucune notification ne sera envoyée."}
        </p>
      </Panel>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" onClick={() => change(-1)}>
          Semaine précédente
        </Button>
        <p className="font-bold">
          Du {days[0]} au {days[6]}
        </p>
        <Button variant="outline" onClick={() => change(1)}>
          Semaine suivante
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-7" aria-label="Calendrier des nuits">
        {days.slice(0, 7).map((day) => {
          const a = Date.parse(`${day}T00:00:00Z`);
          const b = a + 86400000;
          const shifts = data.shifts.filter(
            (s) => Date.parse(s.starts_at) < b && Date.parse(s.ends_at) > a,
          );
          return (
            <section key={day} className="min-w-0 rounded-2xl border bg-card p-3">
              <h3 className="mb-3 text-sm font-bold capitalize">
                {new Intl.DateTimeFormat("fr-FR", {
                  timeZone: "Africa/Dakar",
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                }).format(a)}
              </h3>
              {shifts.length ? (
                shifts.map((s) => (
                  <article
                    key={s.id}
                    className="mb-2 rounded-xl border border-primary/20 bg-secondary p-2 text-xs"
                  >
                    <p className="font-bold break-words">{names.get(s.member_id) ?? "Membre"}</p>
                    <p className="mt-1">{shiftLabel(s)}</p>
                  </article>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">Aucune nuit</p>
              )}
            </section>
          );
        })}
      </div>
      {admin ? (
        <Panel title="Ajouter une nuit">
          <form
            className="grid gap-4 md:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              action.mutate(() =>
                supabase.rpc("admin_create_clinic_shift", {
                  p_clinic_id: clinic,
                  p_member_id: member,
                  p_starts_at: `${start}:00Z`,
                  p_ends_at: `${end}:00Z`,
                }),
              );
            }}
          >
            <Choice
              label="Personnel affecté"
              value={member}
              onChange={setMember}
              items={data.members
                .filter((m) => m.status === "approved")
                .map((m) => ({ id: m.id, label: m.display_name }))}
            />
            <div>
              <label className="text-sm font-semibold">
                Début de nuit (Sénégal)
                <Input
                  type="datetime-local"
                  required
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                />
              </label>
            </div>
            <label className="text-sm font-semibold">
              Fin de nuit (Sénégal)
              <Input
                type="datetime-local"
                required
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
            <Button type="submit" disabled={action.isPending || !member}>
              Enregistrer la nuit
            </Button>
          </form>
          <p className="mt-3 text-xs text-muted-foreground">
            Nuit future, maximum 24 heures. Les chevauchements d’un même membre sont refusés.
          </p>
        </Panel>
      ) : (
        <Panel title="Proposer un échange">
          <p className="mb-4 text-sm text-muted-foreground">
            Votre envoi vaut votre accord. Votre collègue doit accepter, puis un administrateur
            valide. Sélectionnez deux nuits de cette semaine.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <Choice
              label="Ma nuit à proposer"
              value={offered}
              onChange={setOffered}
              items={owned.map((s) => ({ id: s.id, label: shiftLabel(s) }))}
            />
            <Choice
              label="Nuit du collègue souhaitée"
              value={requested}
              onChange={setRequested}
              items={available.map((s) => ({
                id: s.id,
                label: `${names.get(s.member_id) ?? "Collègue"} · ${shiftLabel(s)}`,
              }))}
            />
          </div>
          <Button
            className="mt-4"
            disabled={action.isPending || !offered || !requested}
            onClick={() =>
              action.mutate(() =>
                supabase.rpc("request_clinic_swap", {
                  p_offered_id: offered,
                  p_requested_id: requested,
                }),
              )
            }
          >
            Accepter et proposer l’échange
          </Button>
        </Panel>
      )}
      <Panel title="Échanges et historique">
        {data.swaps.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun échange pour cette clinique.</p>
        )}
        {data.swaps.map((s) => (
          <article key={s.id} className="border-b py-4 last:border-0">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {names.get(s.initiator_id) ?? "Membre"} ↔{" "}
                  {names.get(s.recipient_id) ?? "Collègue"}
                </p>
                <p className="text-sm">
                  {s.offered ? shiftLabel(s.offered) : "Nuit"} /{" "}
                  {s.requested ? shiftLabel(s.requested) : "Nuit"}
                </p>
                <p className="mt-1 text-sm font-bold text-primary">{swapLabels[s.status]}</p>
                <p className="text-xs text-muted-foreground">
                  Premier accord : confirmé · Deuxième accord :{" "}
                  {s.recipient_accepted_at ? "confirmé" : "non confirmé"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {admin && canReviewSwap(s) && (
                  <>
                    <Button
                      disabled={action.isPending}
                      onClick={() =>
                        action.mutate(() =>
                          supabase.rpc("admin_review_clinic_swap", { p_id: s.id, p_approve: true }),
                        )
                      }
                    >
                      Approuver l’échange
                    </Button>
                    <Button
                      variant="outline"
                      disabled={action.isPending}
                      onClick={() =>
                        action.mutate(() =>
                          supabase.rpc("admin_review_clinic_swap", {
                            p_id: s.id,
                            p_approve: false,
                          }),
                        )
                      }
                    >
                      Refuser l’échange
                    </Button>
                  </>
                )}
                {!admin && mine.includes(s.recipient_id) && s.status === "awaiting_acceptance" && (
                  <>
                    <Button
                      disabled={action.isPending}
                      onClick={() =>
                        action.mutate(() =>
                          supabase.rpc("respond_clinic_swap", { p_id: s.id, p_action: "accept" }),
                        )
                      }
                    >
                      Accepter l’échange
                    </Button>
                    <Button
                      variant="outline"
                      disabled={action.isPending}
                      onClick={() =>
                        action.mutate(() =>
                          supabase.rpc("respond_clinic_swap", { p_id: s.id, p_action: "reject" }),
                        )
                      }
                    >
                      Refuser l’échange
                    </Button>
                  </>
                )}
                {!admin &&
                  mine.includes(s.initiator_id) &&
                  ["awaiting_acceptance", "awaiting_admin"].includes(s.status) && (
                    <Button
                      variant="outline"
                      disabled={action.isPending}
                      onClick={() =>
                        action.mutate(() =>
                          supabase.rpc("respond_clinic_swap", { p_id: s.id, p_action: "cancel" }),
                        )
                      }
                    >
                      Annuler ma proposition
                    </Button>
                  )}
              </div>
            </div>
          </article>
        ))}
        <PageControls page={swapPage} count={data.swapCount} onPage={onSwapPage} label="Échanges" />
      </Panel>
    </div>
  );
}
export function ClinicIntro({ children }: { children: ReactNode }) {
  return (
    <div className="mb-5 rounded-2xl border border-primary/20 bg-secondary p-4 text-sm">
      {children}
    </div>
  );
}
