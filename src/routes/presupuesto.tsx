import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChartPie, Info, Sparkles } from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo, validAmount } from "@/components/personal/demo";
import { availableCategories } from "@/components/personal/categories";
import { monthName, TODAY } from "@/components/personal/periods";
import { budgetRows, budgetTotal, spentIn, typicalSpend } from "@/components/personal/budgets";
export const Route = createFileRoute("/presupuesto")({
  head: () => pageHead("Presupuesto", "Pon un límite al mes por categoría y mira cuánto te queda."),
  component: Budget,
});
const MONTH = TODAY.slice(0, 7);
function Budget() {
  const { movements, categories, budgets, setBudget, money, currency } = useDemo();
  const stateText = (left: number, state: "bien" | "cerca" | "pasado") =>
    state === "pasado"
      ? `Te pasaste ${money(-left)}`
      : state === "cerca"
        ? `Cerca del límite · quedan ${money(left)}`
        : `Te quedan ${money(left)}`;
  const [editing, setEditing] = useState("");
  const [value, setValue] = useState("");
  const list = budgetRows(movements, budgets, MONTH);
  const total = budgetTotal(list);
  const month = monthName(MONTH);
  // Con límite primero; después el resto de categorías de gasto encendidas.
  const others = availableCategories(categories, "gasto")
    .map((c) => c.name)
    .filter((name) => !(name in budgets));
  const open = (category: string) => {
    setEditing(editing === category ? "" : category);
    setValue(budgets[category] ? String(budgets[category]) : "");
  };
  const form = (category: string) => {
    const usual = typicalSpend(movements, category);
    return (
      <form
        className="budget-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!validAmount(value)) return;
          setBudget(category, Math.round(Number(value) * 100) / 100);
          setEditing("");
        }}
      >
        <label className="form-label">
          Límite al mes para {category}
          <div className="amount-input">
            <span>{currency.symbol}</span>
            <input
              aria-label={`Límite al mes para ${category}`}
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              required
              autoFocus
              placeholder="0.00"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <span>{currency.code}</span>
          </div>
        </label>
        <p className="budget-hint">
          <Sparkles size={15} />
          {usual > 0 ? (
            <>
              Sueles gastar unos {money(usual)} al mes.
              <button type="button" className="text-link" onClick={() => setValue(String(usual))}>
                Usar esa cifra
              </button>
            </>
          ) : (
            "Aún no tienes gastos anteriores aquí para sugerirte una cifra."
          )}
        </p>
        <div className="row-form-actions">
          <button type="submit" className="button primary">
            Guardar límite
          </button>
          {category in budgets && (
            <button
              type="button"
              className="button outline"
              onClick={() => {
                setBudget(category, null);
                setEditing("");
              }}
            >
              Quitar límite
            </button>
          )}
          <button type="button" className="text-link" onClick={() => setEditing("")}>
            Cancelar
          </button>
        </div>
      </form>
    );
  };
  return (
    <>
      <PageHeading
        eyebrow="TÚ DECIDES CUÁNTO"
        title="Tu presupuesto, sin complicarte."
        description="Un límite al mes en las categorías que quieras cuidar. Nada más."
      />
      <section className={`budget-summary ${total.left < 0 ? "pasado" : ""}`} role="status">
        <ChartPie size={26} />
        {list.length > 0 ? (
          <div>
            <strong>
              {total.left < 0
                ? `Te pasaste ${money(-total.left)} de tu presupuesto de ${month}`
                : `Te quedan ${money(total.left)} de tu presupuesto de ${month}`}
            </strong>
            <p>
              Llevas {money(total.spent)} de {money(total.limit)} ·{" "}
              {list.length === 1
                ? "1 categoría con límite"
                : `${list.length} categorías con límite`}
            </p>
          </div>
        ) : (
          <div>
            <strong>Aún no tienes límites</strong>
            <p>Empieza por una sola categoría. Con dos o tres ya ayuda.</p>
          </div>
        )}
      </section>
      <div className="budget-columns">
        {list.length > 0 && (
          <section className="panel budget-panel">
            <h2>Con límite este mes</h2>
            <ul className="budget-list">
              {list.map((b) => (
                <li key={b.category}>
                  <button
                    type="button"
                    className="budget-head"
                    aria-expanded={editing === b.category}
                    onClick={() => open(b.category)}
                  >
                    <span className="budget-name">
                      <strong>{b.category}</strong>
                      <span>
                        {money(b.spent)} de {money(b.limit)}
                      </span>
                    </span>
                    <span className={`budget-state ${b.state}`}>{stateText(b.left, b.state)}</span>
                  </button>
                  <div
                    className={`progress-track budget-track ${b.state}`}
                    role="progressbar"
                    aria-label={`${b.category}: usado`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.min(100, Math.round(b.used * 100))}
                  >
                    <span style={{ width: `${Math.min(100, b.used * 100)}%` }} />
                  </div>
                  {editing === b.category && form(b.category)}
                </li>
              ))}
            </ul>
          </section>
        )}
        {others.length > 0 && (
          <section className="panel budget-panel">
            <h2>Sin límite</h2>
            <p className="budget-intro">
              No hace falta ponerlo en todas. Elige las que te importan.
            </p>
            <ul className="budget-list plain">
              {others.map((name) => (
                <li key={name}>
                  <div className="budget-head static">
                    <span className="budget-name">
                      <strong>{name}</strong>
                      <span>Llevas {money(spentIn(movements, name, MONTH))} este mes</span>
                    </span>
                    <button
                      type="button"
                      className="button outline small"
                      aria-expanded={editing === name}
                      aria-label={`Poner límite a ${name}`}
                      onClick={() => open(name)}
                    >
                      Poner límite
                    </button>
                  </div>
                  {editing === name && form(name)}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <p className="form-note">
        <Info size={17} /> El límite se repite cada mes. Es una propuesta: no se guarda al recargar.
      </p>
    </>
  );
}
