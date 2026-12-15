import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Info } from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo } from "@/components/personal/demo";
import { roleLabel } from "@/components/personal/people";
export const Route = createFileRoute("/perfil")({
  head: () => pageHead("Perfil", "Tu nombre, tu correo y tus preferencias en Cada Menudo Personal."),
  component: Profile,
});
function Profile() {
  const { family, me, sharing } = useDemo();
  const person = family.find((p) => p.id === me);
  const [name, setName] = useState("Carla Méndez");
  const [email, setEmail] = useState("carla@ejemplo.com");
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState(false);
  const edit = (set: (v: string) => void) => (e: { target: { value: string } }) => {
    set(e.target.value);
    setSaved(false);
  };
  return (
    <>
      <PageHeading
        eyebrow="MI CUENTA"
        title="Tu perfil."
        description="Tus datos para entrar y para que te reconozcan en tu familia."
      />
      <section className="panel account-panel">
        <div className="panel-heading">
          <div>
            <h2>Tus datos</h2>
            {person && <p>{roleLabel(person, sharing)}</p>}
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSaved(true);
          }}
        >
          <label className="form-label">
            Nombre
            <input required maxLength={60} value={name} onChange={edit(setName)} />
          </label>
          <label className="form-label">
            Correo
            <input required type="email" maxLength={80} value={email} onChange={edit(setEmail)} />
          </label>
          <label className="form-label">
            Teléfono (opcional)
            <input
              type="tel"
              maxLength={20}
              placeholder="787 555 0100"
              value={phone}
              onChange={edit(setPhone)}
            />
          </label>
          <dl className="account-facts">
            <div>
              <dt>Moneda</dt>
              <dd>Dólar estadounidense (USD)</dd>
            </div>
            <div>
              <dt>Contraseña</dt>
              <dd>Se cambia desde aquí en la versión con cuentas</dd>
            </div>
          </dl>
          <button type="submit" className="button primary">
            Guardar cambios
          </button>
          {saved && (
            <p className="form-note" role="status">
              <Info size={17} /> Guardado en esta vista de ejemplo. Se reinicia al recargar.
            </p>
          )}
        </form>
      </section>
    </>
  );
}
