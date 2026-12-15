import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ChevronRight, Info, Trash2, UserPlus } from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { money, pageHead, useDemo } from "@/components/personal/demo";
import { monthName, TODAY } from "@/components/personal/periods";
import {
  canHaveAccess,
  ME,
  OWN_ACCESS_AGE,
  relationLabel,
  roleLabel,
  spendByPerson,
  validContact,
  type Relation,
  type Sharing,
} from "@/components/personal/people";
export const Route = createFileRoute("/familia")({
  head: () =>
    pageHead("Mi familia", "Añade a las personas de tu familia y mira los gastos de cada quien."),
  component: Family,
});
const MONTH = TODAY.slice(0, 7);
const relations: Relation[] = ["pareja", "hijo"];
function SharingChoice({ value, onChange }: { value: Sharing; onChange: (s: Sharing) => void }) {
  const options = [
    {
      value: "todo" as const,
      title: "Compartimos todo",
      text: "Los dos ven, registran y administran todo por igual.",
    },
    {
      value: "separado" as const,
      title: "Cada quien lo suyo",
      text: "Cada uno ve lo propio, lo compartido y lo de los hijos.",
    },
  ];
  return (
    <fieldset className="sharing-options">
      <legend>¿Cómo manejan el dinero?</legend>
      {options.map((o) => (
        <label key={o.value}>
          <input
            type="radio"
            name="sharing"
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          <span>
            <strong>{o.title}</strong>
            <span>{o.text}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
function Family() {
  const {
    movements,
    people,
    family,
    me,
    canShare,
    sharing,
    setSharing,
    setAccess,
    setViewer,
    addPerson,
    removePerson,
  } = useDemo();
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<Relation>("pareja");
  const [age, setAge] = useState("");
  const [removing, setRemoving] = useState("");
  const [inviting, setInviting] = useState("");
  const [contact, setContact] = useState("");
  const [choice, setChoice] = useState<Sharing>("todo");
  // Solo el titular da y quita accesos; la pareja que comparte todo también añade personas.
  const owner = me === ME;
  const viewer = family.find((p) => p.id === me);
  const manages = owner || (viewer?.relation === "pareja" && sharing === "todo");
  const parts = spendByPerson(
    movements.filter((m) => m.date.startsWith(MONTH)),
    // El titular siempre ve a toda la familia en la lista, aunque no vea su dinero.
    owner ? family : people,
    canShare,
  );
  const total = Math.round(parts.reduce((sum, p) => sum + p.total, 0) * 100) / 100;
  const taken = family.some((p) => p.name.toLowerCase() === name.trim().toLowerCase());
  const years = Number(age);
  const ageOk = relation !== "hijo" || (age !== "" && Number.isInteger(years) && years >= 0);
  const partnerIn = family.some((p) => p.relation === "pareja" && p.access === "activo");
  return (
    <>
      <PageHeading
        eyebrow="UNA SOLA CUENTA, VARIAS PERSONAS"
        title="Tu familia, en el mismo lugar."
        description="Cada movimiento se asigna a una persona o queda como compartido."
        action={
          <Link to="/mas" className="text-link">
            <ArrowLeft size={16} /> Volver a Más
          </Link>
        }
      />
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Gastos de {monthName(MONTH)}</h2>
            <p>Cada gasto se cuenta una sola vez. Toca a alguien para ver sus movimientos.</p>
          </div>
          <strong className="family-total">{money(total)}</strong>
        </div>
        <ul className="family-list">
          {parts.map((p) => {
            const person = family.find((x) => x.id === p.id);
            // Con «cada quien lo suyo», lo personal del otro adulto no se muestra.
            const hidden = person !== undefined && !people.includes(person);
            const body = (
              <>
                <span className="avatar">{p.name.slice(0, 1).toUpperCase()}</span>
                <span className="movement-name">
                  <strong>{p.name}</strong>
                  <span>
                    {person ? (
                      <>
                        {[
                          // No repetir «Pareja · Pareja» cuando el nombre ya lo dice.
                          relationLabel[person.relation] === p.name
                            ? ""
                            : relationLabel[person.relation],
                          person.age !== undefined ? `${person.age} años` : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")}{" "}
                        <span className={`role-pill ${person.access}`}>
                          {roleLabel(person, sharing)}
                        </span>
                      </>
                    ) : (
                      "Lo que es de todos en casa"
                    )}
                  </span>
                </span>
                <strong className="movement-amount">{hidden ? "Privado" : money(p.total)}</strong>
              </>
            );
            return (
              <li key={p.id}>
                <div className="family-row">
                  {hidden ? (
                    <div className="family-private">{body}</div>
                  ) : (
                    <Link
                      to="/movimientos"
                      search={{ persona: p.id, tipo: "gasto", periodo: "mes", mes: MONTH }}
                      aria-label={`Ver movimientos de ${p.name}`}
                    >
                      {body}
                      <ChevronRight size={18} />
                    </Link>
                  )}
                  {person && p.id !== ME && owner && (
                    <button
                      className="row-action danger"
                      aria-label={`Quitar a ${p.name}`}
                      title="Quitar de la familia"
                      onClick={() => setRemoving(removing === p.id ? "" : p.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                  {owner && (!person || p.id === ME) && (
                    <span className="row-action-space" aria-hidden="true" />
                  )}
                </div>
                {person && p.id !== ME && owner && (
                  <div className="family-actions">
                    {person.access === "perfil" &&
                      (canHaveAccess(person) ? (
                        <button
                          className="button outline"
                          onClick={() => {
                            setInviting(inviting === p.id ? "" : p.id);
                            setContact(person.contact ?? "");
                            setChoice(sharing);
                          }}
                        >
                          Dar acceso a {p.name}
                        </button>
                      ) : (
                        <span className="row-form-note">
                          Podrá tener acceso propio a los {OWN_ACCESS_AGE} años. Por ahora lo
                          manejas tú.
                        </span>
                      ))}
                    {person.access === "pendiente" && (
                      <>
                        <span className="row-form-note">Invitación enviada a {person.contact}.</span>
                        <button
                          className="button outline"
                          onClick={() => setAccess(p.id, "activo")}
                        >
                          Simular que {p.name} aceptó
                        </button>
                        <button
                          className="button outline"
                          onClick={() => setAccess(p.id, "perfil")}
                        >
                          Cancelar invitación
                        </button>
                      </>
                    )}
                    {person.access === "activo" && (
                      <>
                        <button className="button outline" onClick={() => setViewer(p.id)}>
                          Ver como {p.name}
                        </button>
                        <button
                          className="button outline"
                          onClick={() => setAccess(p.id, "perfil")}
                        >
                          Quitar acceso
                        </button>
                      </>
                    )}
                  </div>
                )}
                {person && inviting === p.id && person.access === "perfil" && (
                  <form
                    className="row-form access-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!validContact(contact)) return;
                      setAccess(p.id, "pendiente", contact.trim());
                      if (person.relation === "pareja") setSharing(choice);
                      setInviting("");
                    }}
                  >
                    <label className="form-label">
                      Correo o teléfono de {p.name}
                      <input
                        required
                        maxLength={80}
                        placeholder="nombre@correo.com"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                      />
                    </label>
                    {person.relation === "pareja" ? (
                      <SharingChoice value={choice} onChange={setChoice} />
                    ) : (
                      <p className="row-form-note">
                        {p.name} verá y registrará solo lo suyo. Tú seguirás viendo todo lo de{" "}
                        {p.name}.
                      </p>
                    )}
                    <p className="row-form-note">
                      Entrará con su propia contraseña y usará tu membresía, sin pagar otra. En
                      esta propuesta no se envía nada.
                    </p>
                    <div className="row-form-actions">
                      <button
                        type="submit"
                        className="button primary"
                        disabled={!validContact(contact)}
                      >
                        Enviar invitación de ejemplo
                      </button>
                      <button
                        type="button"
                        className="button outline"
                        onClick={() => setInviting("")}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}
                {removing === p.id && (
                  <div className="row-form" role="alert">
                    <p className="row-form-note">
                      ¿Quitar a «{p.name}»? Sus movimientos no se borran: pasan a «Compartido».
                    </p>
                    <div className="row-form-actions">
                      <button
                        className="button danger"
                        onClick={() => {
                          removePerson(p.id);
                          setRemoving("");
                        }}
                      >
                        Sí, quitar
                      </button>
                      <button className="button outline" onClick={() => setRemoving("")}>
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {!owner && (
          <p className="form-note">
            <Info size={17} /> Solo el dueño de la cuenta da o quita accesos y maneja el pago.
          </p>
        )}
      </section>
      {owner && partnerIn && (
        <section className="panel family-add">
          <SharingChoice value={sharing} onChange={setSharing} />
        </section>
      )}
      {manages && (
        <section className="panel family-add">
          <div className="panel-heading">
            <div>
              <h2>Añadir persona</h2>
              <p>Solo familia directa: tu pareja y tus hijos. Empiezan como perfiles sin acceso.</p>
            </div>
          </div>
          <form
            className="family-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim() || taken || !ageOk) return;
              addPerson(name.trim(), relation, relation === "hijo" ? years : undefined);
              setName("");
              setAge("");
            }}
          >
            <label className="form-label">
              Nombre
              <input
                maxLength={30}
                required
                placeholder="Por ejemplo: Ana"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="form-label">
              ¿Quién es?
              <select value={relation} onChange={(e) => setRelation(e.target.value as Relation)}>
                {relations.map((r) => (
                  <option key={r} value={r}>
                    {relationLabel[r]}
                  </option>
                ))}
              </select>
            </label>
            {relation === "hijo" && (
              <label className="form-label">
                Edad
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="120"
                  step="1"
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </label>
            )}
            <button
              type="submit"
              className="button primary"
              disabled={!name.trim() || taken || !ageOk}
            >
              <UserPlus size={17} /> Añadir
            </button>
          </form>
          {taken && <p className="form-warning">Ya hay una persona con ese nombre.</p>}
          <p className="form-note">
            <Info size={17} /> Tu pareja puede tener acceso propio, y tus hijos desde los{" "}
            {OWN_ACCESS_AGE} años.
          </p>
        </section>
      )}
    </>
  );
}
