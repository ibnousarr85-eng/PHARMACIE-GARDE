import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { AppShell } from "@/components/garde/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { newPasswordSchema } from "@/lib/password-reset";
export const Route = createFileRoute("/reset-password")({ head: () => ({ meta: [{ title: "Nouveau mot de passe — GARDE" }, { name: "description", content: "Choisissez votre nouveau mot de passe depuis votre lien de récupération sécurisé." }, { property: "og:title", content: "Nouveau mot de passe — GARDE" }, { property: "og:description", content: "Récupération sécurisée du compte GARDE." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }), component: ResetPassword });
function ResetPassword() {
  const [ready, setReady] = useState(false); const [checking, setChecking] = useState(true); const [password, setPassword] = useState(""); const [confirmation, setConfirmation] = useState(""); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false); const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => { if (active && event === "PASSWORD_RECOVERY" && session) { setReady(true); setChecking(false); } });
    supabase.auth.getSession().then(({ data, error }) => { if (active) { if (recovery && data.session && !error) setReady(true); setChecking(false); } }).catch(() => { if (active) setChecking(false); });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    const parsed = newPasswordSchema.safeParse({ password, confirmation });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Vérifiez le mot de passe."); return; }
    if (!ready) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
      if (error) throw new Error("Le mot de passe n’a pas été enregistré. Utilisez un nouveau lien ou choisissez un mot de passe plus robuste.");
      setPassword(""); setConfirmation(""); setDone(true);
      await supabase.auth.signOut();
    } catch (e) { setError(e instanceof Error ? e.message : "Réessayez avec un nouveau lien."); } finally { setBusy(false); }
  };
  return <AppShell size="narrow"><section className="rounded-3xl border bg-card p-6 shadow-[var(--shadow-card)]"><KeyRound className="mb-3 h-10 w-10 text-primary" /><h1 className="text-3xl font-extrabold">Nouveau mot de passe</h1>{checking ? <p role="status" className="mt-4">Vérification du lien…</p> : done ? <p role="status" className="mt-4 rounded-xl bg-secondary p-4">Votre mot de passe a été enregistré. Vous pouvez maintenant vous connecter.</p> : !ready ? <p role="alert" className="mt-4">Ce lien est absent, expiré ou déjà utilisé. Demandez un nouveau lien depuis la connexion administrateur.</p> : <form onSubmit={submit} className="mt-6 space-y-4"><p className="text-sm text-muted-foreground">Choisissez au moins 8 caractères. Ne communiquez ce mot de passe à personne.</p><div><Label htmlFor="new-password">Nouveau mot de passe</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></div><div><Label htmlFor="confirm-password">Confirmer le mot de passe</Label><Input id="confirm-password" type="password" autoComplete="new-password" required value={confirmation} onChange={e => setConfirmation(e.target.value)} /></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button disabled={busy} type="submit" className="w-full">{busy ? "Enregistrement…" : "Enregistrer mon mot de passe"}</Button></form>}<Link to="/admin-connexion" className="mt-5 block font-semibold text-primary">Retour à la connexion administrateur</Link></section></AppShell>;
}
