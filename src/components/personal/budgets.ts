import type { Kind } from "./categories";
import { addMonths, TODAY } from "./periods";

type Row = { type: Kind; category: string; amount: number; date: string };
/** Límite mensual por categoría de gasto; solo las que tienen límite cuentan. */
export type Budgets = Record<string, number>;
export type BudgetState = "bien" | "cerca" | "pasado";

const round = (n: number) => Math.round(n * 100) / 100;

/** Bien hasta el 80 % del límite, cerca desde ahí y pasado al superarlo. */
export const budgetState = (spent: number, limit: number): BudgetState =>
  spent > limit ? "pasado" : spent >= limit * 0.8 ? "cerca" : "bien";

/** Lo gastado en una categoría durante un mes (AAAA-MM). */
export const spentIn = (rows: Row[], category: string, month: string) =>
  round(
    rows
      .filter((r) => r.type === "gasto" && r.category === category && r.date.startsWith(month))
      .reduce((sum, r) => sum + r.amount, 0),
  );

/** Lo que la persona suele gastar al mes: promedio de los tres meses completos anteriores. */
export function typicalSpend(rows: Row[], category: string, today = TODAY) {
  const current = today.slice(0, 7);
  const total = [1, 2, 3].reduce(
    (sum, n) => sum + spentIn(rows, category, addMonths(current, -n)),
    0,
  );
  return Math.round(total / 3);
}

/** Cada categoría con límite, con lo gastado en el mes; primero la más cerca de su límite. */
export function budgetRows(rows: Row[], budgets: Budgets, month = TODAY.slice(0, 7)) {
  return Object.entries(budgets)
    .map(([category, limit]) => {
      const spent = spentIn(rows, category, month);
      return {
        category,
        limit,
        spent,
        left: round(limit - spent),
        used: spent / limit,
        state: budgetState(spent, limit),
      };
    })
    .sort((a, b) => b.used - a.used);
}

/** El presupuesto del mes en una cifra: lo que queda entre todas las categorías con límite. */
export function budgetTotal(list: { limit: number; spent: number }[]) {
  const limit = round(list.reduce((sum, b) => sum + b.limit, 0));
  const spent = round(list.reduce((sum, b) => sum + b.spent, 0));
  return { limit, spent, left: round(limit - spent) };
}

/** Límites de ejemplo de la propuesta. */
export const initialBudgets: Budgets = {
  Alimentación: 220,
  Transportación: 60,
  Entretenimiento: 40,
};
