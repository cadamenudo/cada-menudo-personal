import { CurrencyPicker } from "@/components/personal/currency-picker";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Info } from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo } from "@/components/personal/demo";
import { roleLabel } from "@/components/personal/people";
export const Route = createFileRoute("/perfil")({
  head: () =>
    pageHead("Perfil", "Tu nombre, tu correo y tus preferencias en Cada Menudo Personal."),
  component: Profile,
});
function Profile() {
  const { me } = useDemo();
  return <ProfileForm key={me} />;
}
function ProfileForm() {
  const { family, me, sharing, rename } = useDemo();
  const person = family.find((p) => p.id === me);
  const [name, setName] = useState<string | null>(null);
  const currentName = name ?? person?.name ?? "Yo";
  const nameTaken = family.some(
    (p) => p.id !== me && p.name.toLowerCase() === currentName.trim().toLowerCase(),
  );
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
      <section className="panel account-panel profile-panel">
        <div className="panel-heading">
          <div>
            <h2>Tus datos</h2>
            {person && <p>{roleLabel(person, sharing)}</p>}
          </div>
        </div>
        <form
          className="profile-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!currentName.trim() || nameTaken) return;
            rename(me, currentName);
            setSaved(true);
          }}
        >
          <div className="profile-fields">
            <label className="form-label">
              Nombre
              <input required maxLength={30} value={currentName} onChange={edit(setName)} />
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
          </div>
          <dl className="account-facts">
            <div>
              <dt>Moneda principal</dt>
              <dd>
                <CurrencyPicker />
              </dd>
            </div>
            <div>
              <dt>Contraseña</dt>
              <dd>Se cambia desde aquí en la versión con cuentas</dd>
            </div>
          </dl>
          <div className="profile-save">
            {nameTaken && <p className="form-warning">Ya hay una persona con ese nombre.</p>}
            <button
              type="submit"
              className="button primary"
              disabled={!currentName.trim() || nameTaken}
            >
              Guardar cambios
            </button>
            {saved && (
              <p className="form-note" role="status">
                <Info size={17} /> Guardado en esta vista de ejemplo. Se reinicia al recargar.
              </p>
            )}
          </div>
        </form>
      </section>
    </>
  );
}
