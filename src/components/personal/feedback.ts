import { z } from "zod";

// Contacto de atención facilitado por el equipo de Cada Menudo.
export const SUPPORT_EMAIL = "tech@cadamenudo.com";
export const SUPPORT_WHATSAPP =
  "https://api.whatsapp.com/send/?phone=17862027191&text=Hola+necesito+ayuda+con+Cada+Menudo&type=phone_number";
export const supportMailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Ayuda con Cada Menudo Personal")}`;

// Los mismos tipos de mensaje que ofrece el formulario actual de Cada Menudo.
export const FEEDBACK_KINDS = [
  { id: "sugerencia", label: "Sugerencia" },
  { id: "problema", label: "Problema técnico" },
  { id: "duda", label: "Duda" },
  { id: "felicitacion", label: "Felicitación" },
  { id: "eliminacion", label: "Solicitud de eliminación de datos" },
] as const;

export const MESSAGE_MIN = 5;
export const MESSAGE_MAX = 2000;

const emailShape = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const feedbackSchema = z.object({
  kind: z
    .string()
    .refine((v) => FEEDBACK_KINDS.some((k) => k.id === v), "Elige el tipo de mensaje."),
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, "Cuéntanos un poco más.")
    .max(MESSAGE_MAX, "El mensaje es demasiado largo."),
  name: z.string().trim().max(60, "El nombre es demasiado largo."),
  email: z
    .string()
    .trim()
    .max(254, "El correo es demasiado largo.")
    .refine((v) => v === "" || emailShape.test(v), "Revisa el correo."),
  // Campo oculto: una persona lo deja vacío.
  trap: z.string().max(200),
});

export type Feedback = z.infer<typeof feedbackSchema>;

export const kindLabel = (id: string) => FEEDBACK_KINDS.find((k) => k.id === id)?.label ?? id;

// Devuelve el primer problema del formulario, o "" si se puede enviar.
export function feedbackProblem(input: unknown): string {
  const result = feedbackSchema.safeParse(input);
  return result.success ? "" : (result.error.issues[0]?.message ?? "Revisa el formulario.");
}
