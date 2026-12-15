import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowUpRight, CircleCheck, Mail, MessageCircle } from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead } from "@/components/personal/demo";
import {
  FEEDBACK_KINDS,
  MESSAGE_MAX,
  SUPPORT_EMAIL,
  SUPPORT_WHATSAPP,
  feedbackProblem,
  supportMailto,
} from "@/components/personal/feedback";
import { sendFeedback } from "@/lib/feedback.functions";

export const Route = createFileRoute("/ayuda")({
  head: () =>
    pageHead(
      "Ayuda",
      "Escríbenos por WhatsApp o correo, o envíanos tu opinión sobre Cada Menudo Personal.",
    ),
  component: Help,
});

function Help() {
  const send = useServerFn(sendFeedback);
  const [kind, setKind] = useState("");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState("");

  const submit = async () => {
    if (state === "sending") return;
    const input = { kind, message, name, email, trap };
    const issue = feedbackProblem(input);
    if (issue) {
      setProblem(issue);
      return;
    }
    setProblem("");
    setState("sending");
    try {
      const result = await send({ data: input });
      if (result.ok) {
        setState("sent");
        setKind("");
        setMessage("");
        return;
      }
    } catch {
      // se informa abajo
    }
    setState("idle");
    setProblem("No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos por WhatsApp.");
  };

  return (
    <>
      <PageHeading
        eyebrow="SERVICIO AL CONSUMIDOR"
        title="Estamos para ayudarte."
        description="Elige cómo prefieres contactarnos para resolver tus dudas sobre Cada Menudo Personal."
      />
      <div className="help-contacts">
        <a
          className="panel help-contact"
          href={SUPPORT_WHATSAPP}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="help-contact-top">
            <span className="movement-icon">
              <MessageCircle size={24} />
            </span>
            <ArrowUpRight size={18} />
          </span>
          <h2>Mensaje</h2>
          <p>Conversemos por WhatsApp</p>
          <strong>Abrir WhatsApp</strong>
        </a>
        <a className="panel help-contact" href={supportMailto}>
          <span className="help-contact-top">
            <span className="movement-icon">
              <Mail size={24} />
            </span>
            <ArrowUpRight size={18} />
          </span>
          <h2>Email</h2>
          <p>{SUPPORT_EMAIL}</p>
          <strong>Escribir un email</strong>
        </a>
      </div>
      <section className="panel help-feedback" aria-labelledby="opinion-title">
        <div className="panel-heading">
          <div>
            <h2 id="opinion-title">Tu opinión cuenta</h2>
            <p>Queremos mejorar cada día. Déjanos tus sugerencias, dudas o comentarios.</p>
          </div>
        </div>
        {state === "sent" ? (
          <div className="help-sent" role="status">
            <CircleCheck size={28} />
            <div>
              <strong>Gracias, recibimos tu mensaje.</strong>
              <p>Quedó guardado para el equipo de Cada Menudo.</p>
            </div>
            <button type="button" className="button outline" onClick={() => setState("idle")}>
              Enviar otro mensaje
            </button>
          </div>
        ) : (
          <form
            className="help-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <label className="form-label help-wide">
              Tipo de mensaje
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="">Elige una opción</option>
                {FEEDBACK_KINDS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-label help-wide">
              Tu mensaje
              <textarea
                rows={5}
                maxLength={MESSAGE_MAX}
                placeholder="Escribe aquí tu comentario"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <label className="form-label">
              Tu nombre (opcional)
              <input maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="form-label">
              Tu correo (opcional)
              <input
                type="email"
                maxLength={254}
                placeholder="Para poder responderte"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="help-trap" aria-hidden="true">
              Sitio web
              <input
                tabIndex={-1}
                autoComplete="off"
                value={trap}
                onChange={(e) => setTrap(e.target.value)}
              />
            </label>
            <div className="help-wide help-submit">
              {problem && (
                <p className="form-warning" role="alert">
                  {problem}
                </p>
              )}
              <button type="submit" className="button primary" disabled={state === "sending"}>
                {state === "sending" ? "Enviando…" : "Enviar"}
              </button>
            </div>
          </form>
        )}
      </section>
      <section className="panel help-legal" aria-labelledby="legal-title">
        <h2 id="legal-title">Legal</h2>
        <div>
          <Link to="/terminos" className="text-link">
            Términos y condiciones
          </Link>
          <Link to="/privacidad" className="text-link">
            Política de privacidad
          </Link>
        </div>
      </section>
    </>
  );
}
