import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ChevronRight, Info, Trash2, UserPlus } from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { money, pageHead, useDemo } from "@/components/personal/demo";
import { monthName, TODAY } from "@/components/personal/periods";
import {
  ME,
  OWN_ACCESS_AGE,
  relationLabel,
  SHARED,
  spendByPerson,
  type Relation,
} from "@/components/personal/people";
export const Route = createFileRoute("/familia")({
  head: () =>
    pageHead("Mi familia", "Añade a las personas de tu familia y mira los gastos de cada quien."),
  component: Family,
});
const MONTH = TODAY.slice(0, 7);
const relations: Relation[] = ["pareja", "hijo"];
function Family() {
  const { movements, people, addPerson, removePerson } = useDemo();
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<Relation>("pareja");
  const [removing, setRemoving] = useState("");
  const parts = spendByPerson(
    movements.filter((m) => m.date.startsWith(MONTH)),
    people,
  );
  const total = Math.round(parts.reduce((sum, p) => sum + p.total, 0) * 100) / 100;
  const taken = people.some((p) => p.name.toLowerCase() === name.trim().toLowerCase());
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
            const person = people.find((x) => x.id === p.id);
            return (
              <li key={p.id}>
                <div className="family-row">
                  <Link
                    to="/movimientos"
                    search={{ persona: p.id, tipo: "gasto", periodo: "mes", mes: MONTH }}
                    aria-label={`Ver movimientos de ${p.name}`}
                  >
                    <span className="avatar">{p.name.slice(0, 1).toUpperCase()}</span>
                    <span className="movement-name">
                      <strong>{p.name}</strong>
                      <span>
                        {person ? relationLabel[person.relation] : "Lo que es de todos en casa"}
                      </span>
                    </span>
                    <strong className="movement-amount">{money(p.total)}</strong>
                    <ChevronRight size={18} />
                  </Link>
                  {person && p.id !== ME && (
                    <button
                      className="row-action danger"
                      aria-label={`Quitar a ${p.name}`}
                      title="Quitar"
                      onClick={() => setRemoving(removing === p.id ? "" : p.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                {removing === p.id && p.id !== SHARED && (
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
      </section>
      <section className="panel family-add">
        <div className="panel-heading">
          <div>
            <h2>Añadir persona</h2>
            <p>Solo familia directa: tu pareja y tus hijos. Por ahora son perfiles que administras tú.</p>
          </div>
        </div>
        <form
          className="family-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || taken) return;
            addPerson(name.trim(), relation);
            setName("");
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
          <button type="submit" className="button primary" disabled={!name.trim() || taken}>
            <UserPlus size={17} /> Añadir
          </button>
        </form>
        {taken && <p className="form-warning">Ya hay una persona con ese nombre.</p>}
        <p className="form-note">
          <Info size={17} /> En la siguiente etapa tu pareja podrá tener su propio acceso, y tus hijos desde los{" "}
          {OWN_ACCESS_AGE} años.
        </p>
      </section>
    </>
  );
}
