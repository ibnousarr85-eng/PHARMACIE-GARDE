import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Inbox, LayoutDashboard, Loader2, LogOut, Plus, Pill, ShieldAlert, Store } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/lib/admin";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Espace administrateur | GARDE" },
      { name: "description", content: "Tableau de bord, pharmacies, gardes et demandes des pharmaciens sur GARDE." },
      { property: "og:title", content: "Espace administrateur — GARDE" },
      { property: "og:description", content: "Pilotez les gardes, les fiches et les demandes des pharmacies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

const MENU = [
  { to: "/admin", label: "Tableau de bord", hint: "Accueil", icon: LayoutDashboard, exact: true },
  { to: "/admin/pharmacies", label: "Pharmacies", hint: "Liste et fiches", icon: Store },
  { to: "/admin/gardes", label: "Gardes", hint: "Planning", icon: CalendarClock },
  { to: "/admin/demandes", label: "Demandes", hint: "À traiter", icon: Inbox },
  { to: "/admin/medicaments", label: "Médicaments", hint: "Catalogue", icon: Pill },
  { to: "/admin/calendrier", label: "Cliniques", hint: "Nuits et échanges", icon: CalendarClock },
] as const;

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const { data: isAdmin, isLoading } = useIsAdmin(user.id);
  const pathname = useRouterState({ select: (s) => s.location.pathname.replace(/\/$/, "") });
  const navigate = useNavigate();
  const qc = useQueryClient();

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    const { error } = await supabase.auth.signOut();
    if (error) { window.alert("Déconnexion impossible. Réessayez."); return; }
    navigate({ to: "/", replace: true });
  };

  if (isLoading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (!isAdmin)
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-[var(--shadow-card)]">
          <ShieldAlert className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 font-semibold text-foreground">Accès réservé aux administrateurs GARDE.</p>
          <button onClick={signOut} className="mt-3 text-sm font-semibold text-primary">Se déconnecter et revenir à l'application</button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="border-b border-border bg-card md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center gap-3 px-5 py-4 md:py-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Plus className="h-6 w-6" strokeWidth={3} /></span>
          <div>
            <p className="text-xl font-extrabold leading-none text-foreground">GARDE</p>
            <p className="text-xs text-muted-foreground">Espace administrateur</p>
          </div>
        </div>
        <nav aria-label="Menu administrateur" className="flex gap-2 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible">
          {MENU.map(({ to, label, hint, icon: Icon, ...m }) => {
            const active = "exact" in m ? pathname === to : pathname.startsWith(to);
            return (
              <Link key={to} to={to} aria-current={active ? "page" : undefined}
                className={cn("flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors",
                  active ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]" : "text-foreground hover:bg-secondary")}>
                <Icon className="h-5 w-5 shrink-0" />
                <span className="flex flex-col">
                  <span className="text-sm font-bold leading-tight">{label}</span>
                  <span className={cn("hidden text-xs md:block", active ? "text-primary-foreground/80" : "text-muted-foreground")}>{hint}</span>
                </span>
              </Link>
            );
          })}
        </nav>
        <div className="hidden border-t border-border p-3 md:block">
          <p className="truncate px-3 pb-2 text-xs text-muted-foreground">{user.email}</p>
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold text-destructive hover:bg-destructive/10">
            <LogOut className="h-5 w-5" /> Se déconnecter
          </button>
        </div>
      </aside>
      <main className="relative isolate min-w-0 flex-1 overflow-hidden px-5 py-6 pb-24 md:px-10 md:py-8 md:pb-28">
        <div aria-hidden="true" data-testid="admin-top-blob" className="pointer-events-none absolute -right-28 -top-28 -z-10 h-96 w-96 rounded-full bg-blob md:-right-36 md:-top-40 md:h-[34rem] md:w-[34rem]" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-52 top-72 -z-10 h-96 w-96 rounded-full bg-blob/60" />
        <div aria-hidden="true" data-testid="admin-bottom-blob" className="pointer-events-none absolute -bottom-24 left-[5%] -z-10 h-40 w-[90%] rounded-[50%] bg-blob" />
        <div className="mx-auto max-w-6xl"><header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3"><Link to="/" className="text-sm font-semibold text-primary">Retour à l’application</Link><div className="flex min-w-0 items-center gap-3"><span className="max-w-48 truncate text-sm text-muted-foreground">{user.email}</span><button onClick={signOut} className="inline-flex items-center gap-1 text-sm font-semibold text-destructive"><LogOut className="h-4 w-4" />Déconnexion</button></div></header><Outlet /></div>
        <button onClick={signOut} className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/40 py-3 text-sm font-bold text-destructive md:hidden">
          <LogOut className="h-4 w-4" /> Se déconnecter
        </button>
      </main>
    </div>
  );
}
