import { activeDuty, type DutyPeriod } from "@/lib/duty";

export const NR = "Non renseigné";
export const show = (v: string | number | null | undefined) => (v == null || String(v).trim() === "" ? NR : String(v));

type Fiche = { address: string | null; phone: string | null; habitual_hours: string | null; region: string | null; department: string | null; city: string | null; commune: string | null; lat: number | null; lng: number | null };
/** Required fields for a complete pharmacy listing. */
export function missingFields(p: Fiche) {
  const miss: string[] = [];
  const empty = (v: string | null) => !v || !v.trim();
  if (empty(p.address)) miss.push("Adresse");
  if (empty(p.region)) miss.push("Région");
  if (empty(p.department)) miss.push("Département");
  if (empty(p.commune) && empty(p.city)) miss.push("Commune");
  if (empty(p.phone)) miss.push("Téléphone");
  if (p.lat == null || p.lng == null) miss.push("GPS");
  if (empty(p.habitual_hours)) miss.push("Horaires");
  return miss;
}

export type DutyStatus = "upcoming" | "current" | "ended" | "cancelled";
export const DUTY_STATUS_LABEL: Record<DutyStatus, string> = { upcoming: "À venir", current: "En cours", ended: "Terminée", cancelled: "Annulée" };
/** "En cours" reuses the existing activeDuty rule (same as the public duty display). */
export function dutyStatus(r: DutyPeriod, at = Date.now()): DutyStatus {
  if (r.validation_status === "cancelled") return "cancelled";
  if (activeDuty([r], at)) return "current";
  return Date.parse(r.starts_at) > at ? "upcoming" : "ended";
}

/** ISO week number, for the "semaine concernée" column. */
export function isoWeek(iso: string) {
  const d = new Date(iso);
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return { year: t.getUTCFullYear(), week: Math.ceil(((t.getTime() - y.getTime()) / 86400000 + 1) / 7) };
}

export const WEEKDAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
/** 1 = lundi … 7 = dimanche, in Dakar time (UTC+0). */
export const weekdayOf = (iso: string) => (new Date(iso).getUTCDay() || 7);

/**
 * Opening status from a free-text schedule such as "8h-23h", "08h30 - 22h00" or "24h/24".
 * Returns null when the text cannot be read reliably (never guesses).
 */
export function openNow(hours: string | null | undefined, at = new Date()): boolean | null {
  if (!hours) return null;
  const h = hours.toLowerCase();
  if (/24\s*h?\s*\/\s*24|24h\s*sur\s*24/.test(h)) return true;
  const ranges = [...h.matchAll(/(\d{1,2})\s*h\s*(\d{2})?\s*(?:-|–|à|a)\s*(\d{1,2})\s*h\s*(\d{2})?/g)];
  if (ranges.length !== 1) return null;
  const [, sh, sm, eh, em] = ranges[0]!;
  const start = Number(sh) * 60 + Number(sm ?? 0), end = Number(eh) * 60 + Number(em ?? 0);
  const now = at.getUTCHours() * 60 + at.getUTCMinutes();
  return end > start ? now >= start && now < end : now >= start || now < end;
}

export const REQUEST_CATEGORIES = {
  ajout: { label: "Demande d'ajout", types: ["Proposition d'une nouvelle pharmacie"] },
  signalement: { label: "Signalement d'erreur", types: ["Numéro de téléphone incorrect", "Adresse incorrecte", "Pharmacie fermée", "Horaires de garde incorrects"] },
  modification: { label: "Demande de modification", types: ["Correction des informations", "Modification de la localisation", "Correction des horaires"] },
  assistance: { label: "Assistance", types: ["Problème sur l'application", "Question", "Réclamation"] },
} as const;
export type RequestCategory = keyof typeof REQUEST_CATEGORIES;
export const REQUEST_STATUS_LABEL = { pending: "En attente", in_progress: "En cours de traitement", accepted: "Acceptée", rejected: "Refusée" } as const;
export const requestRef = (id: string) => `DEM-${id.slice(0, 8).toUpperCase()}`;
