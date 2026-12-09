import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/garde/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/admin-connexion")({ head: () => ({ meta: [{ title: "Connexion administrateur | GARDE" }, { name: "robots", content: "noindex" }] }), component: AdminLogin });
function AdminLogin() {
  const navigate = useNavigate(); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setError(""); try {
    const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (result.error || !result.data.user) throw new Error("Adresse e-mail ou mot de passe incorrect, ou compte non confirmé.");
    const role = await supabase.rpc("has_role", { _user_id: result.data.user.id, _role: "admin" });
    if (role.error || role.data !== true) { await supabase.auth.signOut(); throw new Error("Ce compte n’a pas accès à l’administration GARDE."); }
    await navigate({ to: "/admin", replace: true });
  } catch (e) { setError(e instanceof Error ? e.message : "Connexion impossible. Réessayez."); } finally { setBusy(false); } };
  return <AppShell size="narrow"><div className="rounded-3xl border bg-card p-6 shadow-[var(--shadow-card)]"><ShieldCheck className="mb-3 h-10 w-10 text-primary" /><h1 className="text-3xl font-extrabold">Espace administrateur</h1><p className="mt-2 text-muted-foreground">Connectez-vous avec votre compte administrateur GARDE.</p><form className="mt-6 space-y-4" onSubmit={submit}><div><Label htmlFor="admin-email">Adresse e-mail</Label><Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1 h-12 rounded-xl" /></div><div><Label htmlFor="admin-password">Mot de passe</Label><Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-1 h-12 rounded-xl" /></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button disabled={busy} type="submit" className="h-12 w-full rounded-xl">{busy ? "Connexion…" : "Se connecter"}</Button></form><Link to="/" className="mt-5 block text-sm font-semibold text-primary">Retour à l’application</Link></div></AppShell>;
}
