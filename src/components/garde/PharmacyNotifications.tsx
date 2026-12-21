import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Panel } from "@/components/garde/AdminTitle";
import { PageControls, useClinicAction } from "@/components/garde/ClinicCalendar";
import { Button } from "@/components/ui/button";
import { notificationQuery, clinicTime } from "@/lib/clinic-calendar";
import { supabase } from "@/integrations/supabase/client";
export function PharmacyNotifications({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const { data, error, isPending, refetch } = useQuery(notificationQuery(userId, page));
  const action = useClinicAction();
  return (
    <Panel title="Notifications des cliniques" className="mb-5">
      <p className="mb-3 text-sm text-muted-foreground">
        Échanges de nuits approuvés dans les cliniques liées à votre pharmacie. Ce ne sont pas des
        publications de garde.
      </p>
      <Button variant="outline" onClick={() => refetch()}>
        Actualiser les notifications
      </Button>
      {isPending && <p role="status">Chargement des notifications…</p>}
      {error && <p role="alert">Notifications indisponibles.</p>}
      {data?.rows.length === 0 && (
        <p className="mt-3 text-sm">Aucune notification pour votre pharmacie.</p>
      )}
      {data?.rows.map((n) => (
        <article key={n.id} className="border-b py-4">
          <p className="text-sm">{n.message}</p>
          <p className="my-2 text-xs text-muted-foreground">
            {clinicTime(n.created_at)} · {n.read_at ? "Lue" : "Non lue"}
          </p>
          {!n.read_at && (
            <Button
              size="sm"
              variant="outline"
              disabled={action.isPending}
              onClick={() =>
                action.mutate(() => supabase.rpc("read_pharmacy_notification", { p_id: n.id }))
              }
            >
              Marquer comme lue
            </Button>
          )}
        </article>
      ))}
      {data && (
        <PageControls page={page} count={data.count} onPage={setPage} label="Notifications" />
      )}
    </Panel>
  );
}
