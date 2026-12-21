import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { AppShell, BackLink } from "@/components/garde/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/connexion-personnel")({
  head: () => ({
    meta: [
      { title: "Connexion du personnel — GARDE" },
      {
        name: "description",
        content: "Créez votre compte de personnel de clinique et demandez une adhésion vérifiée.",
      },
      { property: "og:title", content: "Personnel des cliniques — GARDE" },
      { property: "og:description", content: "Accès sécurisé au calendrier interne des nuits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StaffLogin,
});
function StaffLogin() {
  const navigate = Route.useNavigate();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/personnel" });
    });
  }, [navigate]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/connexion-personnel` },
        });
        if (error) throw error;
        if (data.session) navigate({ to: "/personnel" });
        else setConfirmation(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/personnel" });
      }
    } catch {
      toast.error(
        "Connexion ou inscription impossible. Vérifiez votre adresse, votre mot de passe et la confirmation de votre e-mail.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <AppShell size="narrow">
      <BackLink to="/" />
      <h1 className="mt-4 text-3xl font-extrabold">Personnel des cliniques</h1>
      <p className="my-4 text-muted-foreground">
        Un compte personnel, puis une adhésion validée pour accéder aux nuits de votre clinique.
      </p>
      {confirmation && (
        <p role="status" className="mb-4 rounded-2xl border bg-secondary p-4">
          Confirmez votre adresse avec le lien reçu par e-mail, puis connectez-vous ici.
        </p>
      )}
      <form className="space-y-4" onSubmit={submit}>
        <label className="block text-sm font-semibold">
          E-mail du personnel
          <Input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold">
          Mot de passe du personnel
          <Input
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            required
            minLength={signup ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <Button type="submit" disabled={busy} className="w-full">
          {signup ? "Créer mon compte personnel" : "Se connecter au planning"}
        </Button>
      </form>
      <Button className="mt-4" variant="outline" onClick={() => setSignup(!signup)}>
        {signup ? "J’ai déjà un compte" : "Créer un compte personnel"}
      </Button>
      <Link to="/auth" className="mt-5 block text-sm text-primary">
        Vous êtes pharmacien ? Accéder à l’espace pharmacien
      </Link>
    </AppShell>
  );
}
