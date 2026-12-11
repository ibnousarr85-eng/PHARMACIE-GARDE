import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, Mail } from "lucide-react";
import { AppShell } from "@/components/garde/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/admin-connexion")({ head: () => ({ meta: [{ title: "Connexion administrateur | GARDE" }, { name: "description", content: "Accès sécurisé et récupération du mot de passe administrateur GARDE." }, { property: "og:title", content: "Connexion administrateur — GARDE" }, { property: "og:description", content: "Accès sécurisé à l’administration GARDE." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }), component: AdminLogin });
function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [forgot, setForgot] = useState(false); const [sent, setSent] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      if (forgot) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (resetError) throw new Error("Le lien n’a pas pu être envoyé. Réessayez plus tard ou vérifiez l’adresse e-mail.");
        setSent(true); return;
      }
      const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error || !result.data.user) throw new Error("Adresse e-mail ou mot de passe incorrect, ou compte non confirmé.");
      const role = await supabase.rpc("has_role", { _user_id: result.data.user.id, _role: "admin" });
      if (role.error || role.data !== true) { await supabase.auth.signOut(); throw new Error("Ce compte n’a pas accès à l’administration GARDE."); }
      await navigate({ to: "/admin", replace: true });
    } catch (e) { setError(e instanceof Error ? e.message : "Connexion impossible. Réessayez."); } finally { setBusy(false); }
  };
  return <AppShell size="narrow"><div className="rounded-3xl border bg-card p-6 shadow-[var(--shadow-card)]"><ShieldCheck className="mb-3 h-10 w-10 text-primary" /><h1 className="text-3xl font-extrabold">{forgot ? "Choisir un nouveau mot de passe" : "Espace administrateur"}</h1><p className="mt-2 text-muted-foreground">{forgot ? "Recevez un lien personnel par e-mail. Votre mot de passe actuel n’est jamais affiché ni communiqué." : "Connectez-vous avec votre compte administrateur GARDE."}</p>
    {sent ? <div role="status" className="mt-6 rounded-2xl bg-secondary p-4"><Mail className="mb-2 text-primary" /><p className="font-semibold">Vérifiez votre boîte e-mail</p><p className="mt-2 text-sm">Si cette adresse correspond à un compte, un lien de récupération vous sera envoyé. Ouvrez-le pour choisir votre mot de passe. Pensez aux courriers indésirables.</p></div> : <form className="mt-6 space-y-4" onSubmit={submit}><div><Label htmlFor="admin-email">Adresse e-mail</Label><Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1 h-12 rounded-xl" /></div>{!forgot && <div><Label htmlFor="admin-password">Mot de passe</Label><Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-1 h-12 rounded-xl" /></div>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button disabled={busy} type="submit" className="h-12 w-full rounded-xl">{busy ? "Veuillez patienter…" : forgot ? "Envoyer le lien de récupération" : "Se connecter"}</Button></form>}
    <Button variant="link" disabled={busy} className="mt-3 px-0" onClick={() => { setForgot(!forgot); setSent(false); setError(""); setPassword(""); }}>{forgot ? "Revenir à la connexion" : "Mot de passe oublié ou pas encore défini ?"}</Button><p className="mt-3 rounded-xl bg-muted p-3 text-xs text-muted-foreground">Accès réservé aux comptes autorisés. Une récupération de mot de passe ne donne pas de droits administrateur.</p><Link to="/" className="mt-5 block text-sm font-semibold text-primary">Retour à l’application</Link></div></AppShell>;
}
