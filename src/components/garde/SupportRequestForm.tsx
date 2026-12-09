import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { REQUEST_CATEGORIES, requestRef, type RequestCategory } from "@/lib/admin-directory";
import { supportRequestSchema } from "@/lib/support-requests";

export function SupportRequestForm({ pharmacyId }: { pharmacyId?: string }) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<RequestCategory>(pharmacyId ? "signalement" : "ajout");
  const [type, setType] = useState<string>(REQUEST_CATEGORIES[category].types[0]);
  const [name, setName] = useState(""); const [contact, setContact] = useState(""); const [description, setDescription] = useState("");
  const send = useMutation({ mutationFn: async () => {
    const parsed = supportRequestSchema.safeParse({ category, request_type: type, requester_name: name, contact, description, pharmacy_id: category === "ajout" ? null : pharmacyId ?? null });
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message);
    const id = crypto.randomUUID();
    const { error } = await supabase.from("support_requests").insert({ ...parsed.data, contact: contact.trim() || null, id });
    if (error) throw new Error("Votre demande n’a pas pu être enregistrée. Réessayez.");
    return id;
  }, onSuccess: id => { toast.success(`Demande enregistrée : ${requestRef(id)}. Elle sera consultable par l’administration.`); setOpen(false); setDescription(""); }, onError: (e: Error) => toast.error(e.message) });
  return <><Button variant="outline" onClick={() => setOpen(true)} className="mt-4 rounded-xl">{pharmacyId ? "Signaler / Proposer une correction" : "Proposer une pharmacie / Contacter GARDE"}</Button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Envoyer une demande à GARDE</DialogTitle></DialogHeader>
      <form className="space-y-4" onSubmit={e => { e.preventDefault(); send.mutate(); }}>
        <div><Label htmlFor="request-category">Catégorie</Label><select id="request-category" className="mt-1 h-11 w-full rounded-xl border bg-background px-3" value={category} onChange={e => { const c = e.target.value as RequestCategory; setCategory(c); setType(REQUEST_CATEGORIES[c].types[0]); }}>{Object.entries(REQUEST_CATEGORIES).map(([key,v]) => <option key={key} value={key}>{v.label}</option>)}</select></div>
        <div><Label htmlFor="request-type">Type de demande</Label><select id="request-type" className="mt-1 h-11 w-full rounded-xl border bg-background px-3" value={type} onChange={e => setType(e.target.value)}>{REQUEST_CATEGORIES[category].types.map(t => <option key={t}>{t}</option>)}</select></div>
        <div><Label htmlFor="request-name">Votre nom</Label><Input id="request-name" required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></div>
        <div><Label htmlFor="request-contact">E-mail ou téléphone (facultatif)</Label><Input id="request-contact" maxLength={255} value={contact} onChange={e => setContact(e.target.value)} /></div>
        <div><Label htmlFor="request-description">Description et informations à vérifier</Label><textarea id="request-description" required minLength={5} maxLength={2000} rows={5} className="mt-1 w-full rounded-xl border bg-background p-3" value={description} onChange={e => setDescription(e.target.value)} /><p className="text-xs text-muted-foreground">Pour un ajout : indiquez le nom, l’adresse, le téléphone, les horaires, la position exacte et leur source. Aucune fiche ne sera modifiée automatiquement.</p></div>
        <Button type="submit" disabled={send.isPending} className="w-full">{send.isPending ? "Envoi…" : "Envoyer la demande"}</Button>
      </form></DialogContent></Dialog></>;
}
