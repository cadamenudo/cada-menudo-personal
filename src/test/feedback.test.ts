import { describe, expect, it } from "vitest";
import {
  FEEDBACK_KINDS,
  feedbackProblem,
  feedbackSchema,
  SUPPORT_EMAIL,
  SUPPORT_WHATSAPP,
} from "@/components/personal/feedback";

const base = { kind: "sugerencia", message: "Me gustaría ver más gráficas.", name: "", email: "", trap: "" };

describe("comentarios de Ayuda", () => {
  it("ofrece los cinco tipos de mensaje del formulario actual", () => {
    expect(FEEDBACK_KINDS.map((k) => k.label)).toEqual([
      "Sugerencia",
      "Problema técnico",
      "Duda",
      "Felicitación",
      "Solicitud de eliminación de datos",
    ]);
  });
  it("usa el correo y el WhatsApp de atención del equipo", () => {
    expect(SUPPORT_EMAIL).toBe("tech@cadamenudo.com");
    expect(SUPPORT_WHATSAPP).toContain("phone=17862027191");
  });
  it("acepta un comentario sin nombre ni correo y limpia espacios", () => {
    expect(feedbackProblem(base)).toBe("");
    expect(feedbackSchema.parse({ ...base, message: "  Hola a todos  " }).message).toBe(
      "Hola a todos",
    );
  });
  it("pide tipo, mensaje suficiente y correo válido", () => {
    expect(feedbackProblem({ ...base, kind: "" })).toBe("Elige el tipo de mensaje.");
    expect(feedbackProblem({ ...base, kind: "otro" })).toBe("Elige el tipo de mensaje.");
    expect(feedbackProblem({ ...base, message: "  ok " })).toBe("Cuéntanos un poco más.");
    expect(feedbackProblem({ ...base, message: "a".repeat(2001) })).toBe(
      "El mensaje es demasiado largo.",
    );
    expect(feedbackProblem({ ...base, email: "carla@" })).toBe("Revisa el correo.");
    expect(feedbackProblem({ ...base, email: "carla@ejemplo.com" })).toBe("");
  });
});
