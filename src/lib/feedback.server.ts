import { notifyOwner } from "@lovable.dev/email-js";
import { kindLabel, type Feedback } from "@/components/personal/feedback";

// Guarda el comentario y, después, avisa al dueño del proyecto. La respuesta depende solo de que se haya guardado.
export async function storeFeedback(data: Feedback): Promise<{ ok: boolean }> {
  const id = crypto.randomUUID();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("feedback_submissions").insert({
    id,
    kind: data.kind,
    message: data.message,
    name: data.name || null,
    email: data.email || null,
  });
  if (error) {
    console.error("feedback insert failed", error.message);
    return { ok: false };
  }
  if (data.trap) return { ok: true }; // un robot: guardado, sin aviso
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return { ok: true };
  await notifyOwner(
    {
      subject: "Nuevo comentario en Cada Menudo Personal",
      text: `Tipo: ${kindLabel(data.kind)}\nNombre: ${data.name || "Sin nombre"}\nCorreo: ${data.email || "Sin correo"}\n\n${data.message}`,
      ...(data.email ? { replyTo: data.email } : {}),
    },
    { apiKey, idempotencyKey: `feedback-${id}` },
  );
  return { ok: true };
}
