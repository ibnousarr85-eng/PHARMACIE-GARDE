import { z } from "zod";
export const newPasswordSchema = z.object({ password: z.string().min(8, "Choisissez au moins 8 caractères."), confirmation: z.string() }).refine(v => v.password === v.confirmation, { message: "Les mots de passe ne correspondent pas.", path: ["confirmation"] });
