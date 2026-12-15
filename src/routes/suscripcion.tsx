import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Info } from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo } from "@/components/personal/demo";
import { ME } from "@/components/personal/people";
export const Route = createFileRoute("/suscripcion")({
  head: () =>
    pageHead("Suscripción", "Tu membresía de Cada Menudo, tu forma de pago y quién la usa."),
  component: Subscription,
});
function Subscription() {
  const { family, me } = useDemo();
  const [notice, setNotice] = useState("");
  // El pago es solo del titular; los demás ven que están incluidos.
  const owner = me === ME;
  const withAccess = family.filter((p) => p.access === "activo").length;
  return (
    <>
      <PageHeading
        eyebrow="MI CUENTA"
        title="Tu suscripción."
        description="Una sola membresía para tu espacio personal, tu familia y tu negocio."
      />
      <section className="panel account-panel subscription-panel">
        <div className="panel-heading">
          <div>
            <h2>Membresía Cada Menudo</h2>
            <p>{owner ? "Está a tu nombre." : "Estás incluido en la membresía de tu familia."}</p>
          </div>
          <span className="role-pill activo">Activa</span>
        </div>
        <dl className="account-facts">
          <div>
            <dt>Incluye</dt>
            <dd>Cada Menudo Personal y Cada Menudo Business</dd>
          </div>
          <div>
            <dt>Personas con acceso</dt>
            <dd>
              {withAccess} de {family.length} ·{" "}
              <Link to="/familia" className="text-link">
                Ver mi familia
              </Link>
            </dd>
          </div>
          {owner && (
            <>
              <div>
                <dt>Próxima renovación</dt>
                <dd>15 de enero de 2027</dd>
              </div>
              <div>
                <dt>Forma de pago</dt>
                <dd>Tarjeta terminada en 4242</dd>
              </div>
            </>
          )}
        </dl>
        {owner ? (
          <div className="row-form-actions">
            <button className="button outline" onClick={() => setNotice("la forma de pago")}>
              Cambiar forma de pago
            </button>
            <button className="button outline" onClick={() => setNotice("tus recibos")}>
              Ver recibos
            </button>
            <button className="button outline" onClick={() => setNotice("la cancelación")}>
              Cancelar suscripción
            </button>
          </div>
        ) : (
          <p className="form-note">
            <Info size={17} /> Solo el dueño de la cuenta maneja el pago.
          </p>
        )}
        {notice && (
          <p className="form-note" role="status">
            <Info size={17} /> Aquí se abriría {notice}. En esta propuesta no hay un pago real.
          </p>
        )}
      </section>
    </>
  );
}
