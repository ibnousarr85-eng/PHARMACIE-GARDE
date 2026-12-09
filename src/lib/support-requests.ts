import { z } from "zod";
import { REQUEST_CATEGORIES } from "@/lib/admin-directory";

export const supportRequestSchema = z.object({
  category: z.enum(["ajout", "signalement", "modification", "assistance"]),
  request_type: z.string().min(1).max(80),
  requester_name: z.string().trim().min(1, "Indiquez votre nom.").max(100),
  contact: z.string().trim().max(255).optional(),
  description: z.string().trim().min(5, "Décrivez votre demande en au moins cinq caractères.").max(2000),
  pharmacy_id: z.string().uuid().nullable(),
}).refine(v => (REQUEST_CATEGORIES[v.category].types as readonly string[]).includes(v.request_type), { message: "Choisissez un type correspondant à la catégorie.", path: ["request_type"] });
