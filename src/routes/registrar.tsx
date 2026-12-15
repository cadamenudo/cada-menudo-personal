import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ArrowDownLeft, ArrowUpRight, Info, PiggyBank } from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo, validAmount } from "@/components/personal/demo";
import { availableCategories, type Kind } from "@/components/personal/categories";
export const Route = createFileRoute("/registrar")({
  head: () =>
    pageHead(
      "Registrar",
      "Prueba el registro simple de un movimiento en la propuesta de Cada Menudo.",
    ),
  component: Register,
});
function Register() {
  const { add, categories } = useDemo();
  const [type, setType] = useState<Kind>("gasto");
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [chosen, setChosen] = useState("");
  const options = availableCategories(categories, type).flatMap((c) =>
    c.subs.map((s) => ({ id: s.id, category: c.name, subcategory: s.name })),
  );
  const choice = options.find((o) => o.id === chosen) ?? options[0];
  const [done, setDone] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="UN PEQUEÑO PASO PARA TI"
        title="Registra y sigue con tu día."
        description="Solo lo necesario. Sin complicaciones."
      />
      <section className="panel register-panel">
        {done ? (
          <div className="success-state">
            <span className="success-icon">
              <Check size={32} />
            </span>
            <h2>¡Movimiento añadido a la propuesta!</h2>
            <p>
              Ya puedes verlo en tu inicio y en movimientos.
              <br />
              Es una prueba: no se guarda al recargar.
            </p>
            <Link to="/movimientos" className="button primary">
              Ver movimientos
            </Link>
            <button
              className="text-link"
              onClick={() => {
                setDone(false);
                setAmount("");
                setName("");
              }}
            >
              Registrar otro
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (validAmount(amount) && name.trim() && choice) {
                add({
                  name: name.trim(),
                  amount: Number(amount),
                  category: choice.category,
                  subcategory: choice.subcategory,
                  type,
                });
                setDone(true);
              }
            }}
          >
            <h2>Nuevo movimiento</h2>
            <div className="type-options">
              {(
                [
                  { value: "ingreso", label: "Ingreso", icon: ArrowDownLeft },
                  { value: "gasto", label: "Gasto", icon: ArrowUpRight },
                  { value: "ahorro", label: "Ahorro", icon: PiggyBank },
                ] as const
              ).map((o) => (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={type === o.value}
                  className={type === o.value ? "selected" : ""}
                  onClick={() => {
                    setType(o.value);
                    setChosen("");
                  }}
                >
                  <o.icon size={20} /> {o.label}
                </button>
              ))}
            </div>
            <label className="form-label">
              ¿Cuánto?
              <div className="amount-input">
                <span>$</span>
                <input
                  aria-label="Importe"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <span>USD</span>
              </div>
            </label>
            <label className="form-label">
              ¿En qué?
              <input
                required
                maxLength={100}
                placeholder="Por ejemplo, compra del supermercado"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="form-label">
              Categoría
              {choice ? (
                <select value={choice.id} onChange={(e) => setChosen(e.target.value)}>
                  {availableCategories(categories, type).map((c) => (
                    <optgroup key={c.id} label={c.name}>
                      {c.subs.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              ) : (
                <span className="form-warning">No tienes categorías encendidas de este tipo.</span>
              )}
              <Link to="/categorias" search={{ tipo: type }} className="text-link">
                Administrar mis categorías
              </Link>
            </label>
            <p className="form-note">
              <Info size={17} /> Se añadirá como un movimiento de hoy, solo en esta propuesta.
            </p>
            <button type="submit" className="button primary full" disabled={!choice}>
              Añadir movimiento de ejemplo
            </button>
            <Link to="/" className="cancel-link">
              Volver al inicio
            </Link>
          </form>
        )}
      </section>
    </>
  );
}
