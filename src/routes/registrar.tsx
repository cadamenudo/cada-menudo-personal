import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ArrowDownLeft, ArrowUpRight, Info } from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo, validAmount } from "@/components/personal/demo";
export const Route = createFileRoute("/registrar")({
  head: () =>
    pageHead(
      "Registrar",
      "Prueba el registro simple de un movimiento en la propuesta de Cada Menudo.",
    ),
  component: Register,
});
function Register() {
  const { add } = useDemo();
  const [type, setType] = useState<"gasto" | "ingreso">("gasto");
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Alimentación");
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
              if (validAmount(amount) && name.trim()) {
                add({ name: name.trim(), amount: Number(amount), category, type });
                setDone(true);
              }
            }}
          >
            <h2>Nuevo movimiento</h2>
            <div className="type-options">
              <button
                type="button"
                aria-pressed={type === "gasto"}
                className={type === "gasto" ? "selected" : ""}
                onClick={() => {
                  setType("gasto");
                  setCategory("Alimentación");
                }}
              >
                <ArrowUpRight size={20} /> Un gasto
              </button>
              <button
                type="button"
                aria-pressed={type === "ingreso"}
                className={type === "ingreso" ? "selected" : ""}
                onClick={() => {
                  setType("ingreso");
                  setCategory("Trabajo");
                }}
              >
                <ArrowDownLeft size={20} /> Un ingreso
              </button>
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
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {(type === "gasto"
                  ? ["Alimentación", "Transporte", "Servicios", "Ocio", "Hogar", "Otros"]
                  : ["Trabajo", "Ingreso extra", "Otros"]
                ).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <p className="form-note">
              <Info size={17} /> Se añadirá como un movimiento de hoy, solo en esta propuesta.
            </p>
            <button type="submit" className="button primary full">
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
