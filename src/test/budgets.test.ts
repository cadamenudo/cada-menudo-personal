import { describe, expect, it } from "vitest";
import {
  budgetRows,
  budgetState,
  budgetTotal,
  spentIn,
  typicalSpend,
} from "@/components/personal/budgets";

const gasto = (category: string, amount: number, date: string) => ({
  type: "gasto" as const,
  category,
  amount,
  date,
});
const rows = [
  gasto("Alimentación", 100, "2026-12-03"),
  gasto("Alimentación", 80, "2026-12-10"),
  gasto("Casa", 900, "2026-12-01"),
  { type: "ingreso" as const, category: "Alimentación", amount: 500, date: "2026-12-02" },
  gasto("Alimentación", 300, "2026-11-05"),
  gasto("Alimentación", 360, "2026-10-05"),
  gasto("Alimentación", 480, "2026-09-05"),
  gasto("Alimentación", 999, "2026-08-05"),
];

describe("presupuesto por categoría", () => {
  it("va bien hasta el 80 %, cerca desde el 80 % y pasado al superar el límite", () => {
    expect(budgetState(310, 400)).toBe("bien");
    expect(budgetState(320, 400)).toBe("cerca");
    expect(budgetState(400, 400)).toBe("cerca");
    expect(budgetState(400.01, 400)).toBe("pasado");
  });
  it("cuenta solo los gastos de esa categoría en ese mes", () => {
    expect(spentIn(rows, "Alimentación", "2026-12")).toBe(180);
  });
  it("sugiere el promedio de los tres meses completos anteriores", () => {
    expect(typicalSpend(rows, "Alimentación", "2026-12-15")).toBe(380);
  });
  it("solo las categorías con límite cuentan, y la más cerca del límite va primero", () => {
    const list = budgetRows(rows, { Casa: 2000, Alimentación: 200 }, "2026-12");
    expect(list.map((b) => [b.category, b.spent, b.left, b.state])).toEqual([
      ["Alimentación", 180, 20, "cerca"],
      ["Casa", 900, 1100, "bien"],
    ]);
    expect(budgetTotal(list)).toEqual({ limit: 2200, spent: 1080, left: 1120 });
  });
});
