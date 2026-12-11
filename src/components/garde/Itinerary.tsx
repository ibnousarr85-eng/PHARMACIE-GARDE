import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigation, LocateFixed, Phone } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useUserLocation } from "@/lib/location";
import { nearbyPharmaciesQuery } from "@/lib/pharmacies";
import { directionsHref, formatDistance, telHref } from "@/lib/format";

export function Itinerary({ lat, lng, name }: { lat: number; lng: number; name: string }) {
  const { location, locating, requestGps, error } = useUserLocation();
  const [mode, setMode] = useState<"driving" | "walking" | "transit">("driving");
  return <section aria-label="Préparer mon itinéraire" className="rounded-2xl border border-border bg-card p-4 space-y-3">
    <h2 className="flex items-center gap-2 font-bold"><Navigation className="h-5 w-5 text-primary" />Préparer mon itinéraire</h2>
    <dl className="text-sm space-y-2"><div><dt className="text-muted-foreground">Départ</dt><dd className="font-semibold">{location?.label ?? "Position à définir"}{location?.source === "city" && " — centre de la ville"}</dd></div><div><dt className="text-muted-foreground">Arrivée</dt><dd className="font-semibold">{name}</dd></div></dl>
    <Button variant="outline" className="w-full whitespace-normal h-auto py-3" disabled={locating} onClick={() => requestGps()}><LocateFixed className="h-4 w-4" />{locating ? "Localisation en cours…" : "Partir de ma position GPS"}</Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <label className="block text-sm font-semibold">Mode de déplacement<select aria-label="Mode de déplacement" className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3" value={mode} onChange={e => setMode(e.target.value as typeof mode)}><option value="driving">En voiture</option><option value="walking">À pied</option><option value="transit">Transports en commun</option></select></label>
    <Button asChild className="w-full rounded-xl"><a href={directionsHref(lat, lng, location, mode)} target="_blank" rel="noreferrer"><Navigation className="h-4 w-4" />Ouvrir le guidage Google Maps</a></Button>
    <p className="text-xs text-muted-foreground">Google Maps s’ouvre pour calculer le trajet et guider votre déplacement. Sans GPS, choisissez le départ dans Maps. Appelez avant de vous déplacer.</p>
  </section>;
}

export function NearestItinerary() {
  const { location, locating, requestGps, error } = useUserLocation();
  const nearest = useQuery({ ...nearbyPharmaciesQuery({ lat: location?.lat ?? 0, lng: location?.lng ?? 0, limit: 1 }), enabled: !!location });
  const p = nearest.data?.[0];
  return <section aria-label="Pharmacie la plus proche" className="mt-5 rounded-2xl border border-primary/20 bg-secondary/40 p-4 space-y-3">
    <h2 className="flex items-center gap-2 font-bold"><Navigation className="h-5 w-5 text-primary" />Votre pharmacie la plus proche</h2>
    {!location ? <><p className="text-sm text-muted-foreground">Utilisez votre position ou choisissez une ville pour trouver un point de départ.</p><Button variant="outline" disabled={locating} onClick={() => requestGps()}>{locating ? "Localisation en cours…" : "Me localiser pour l’itinéraire"}</Button>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}</> : nearest.isPending ? <p role="status">Recherche de la pharmacie la plus proche…</p> : nearest.isError ? <p role="alert">Recherche indisponible. <Button variant="outline" onClick={() => nearest.refetch()}>Réessayer</Button></p> : p ? <>
      <p className="font-bold">{p.name}</p><p className="text-sm text-muted-foreground">{[p.address, p.city].filter(Boolean).join(", ") || "Adresse non renseignée"}<br />À {formatDistance(p.distance_km)} {location.source === "gps" ? "de votre position" : `du centre de ${location.label}`} · distance à vol d’oiseau</p>
      <div className="flex flex-wrap gap-2"><Button asChild><a href={directionsHref(p.lat, p.lng, location)} target="_blank" rel="noreferrer"><Navigation className="h-4 w-4" />Y aller avec Google Maps</a></Button>{p.phone && <Button variant="outline" asChild><a href={telHref(p.phone)}><Phone className="h-4 w-4" />Appeler</a></Button>}<Button variant="outline" asChild><Link to="/pharmacies/$id" params={{ id: p.id }} search={{ demo: false }}>Voir la fiche</Link></Button></div>
      <p className="text-xs text-muted-foreground">La plus proche n’est pas nécessairement ouverte ou de garde. Vérifiez sa fiche avant de partir.</p>
    </> : <p className="text-sm">Aucune pharmacie trouvée autour de ce point.</p>}
  </section>;
}