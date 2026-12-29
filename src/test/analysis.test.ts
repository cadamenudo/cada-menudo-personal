import { describe, expect, it } from "vitest";
import { analysisMoney, breakdown, groupSlices, monthlyShare } from "@/components/personal/analysis";

const row = (type: "gasto" | "ingreso", category: string, subcategory: string, amount: number) => ({
  type,
  category,
  subcategory,
  amount,
});
const rows = [
  row("gasto", "Alimentación", "Supermercado", 150),
  row("gasto", "Casa", "Hipoteca / Alquiler", 700),
  row("gasto", "Alimentación", "Comidas fuera", 50),
  row("gasto", "Casa", "Servicios básicos", 100),
  row("ingreso", "Pago por trabajo", "Salario", 2800),
];

describe("análisis por categoría", () => {
  it("muestra importes sin decimales, redondeando al entero más cercano", () => {
    expect(analysisMoney(114.49)).toBe("$114");
    expect(analysisMoney(114.5)).toBe("$115");
    expect(analysisMoney(114.51)).toBe("$115");
    expect(analysisMoney(3300)).toBe("$3,300");
  });
  it("muestra el porcentaje del mes sobre el total de los meses visibles", () => {
    expect(monthlyShare(250, 1000)).toBe(0.25);
    expect(monthlyShare(0, 0)).toBe(0);
  });
  it("reparte un tipo por categoría, de mayor a menor, con su parte del total", () => {
    expect(breakdown(rows, "gasto")).toEqual([
      { name: "Casa", total: 800, share: 0.8 },
      { name: "Alimentación", total: 200, share: 0.2 },
    ]);
  });
  it("al entrar en una categoría reparte por sus subcategorías", () => {
    expect(breakdown(rows, "gasto", "Alimentación")).toEqual([
      { name: "Supermercado", total: 150, share: 0.75 },
      { name: "Comidas fuera", total: 50, share: 0.25 },
    ]);
  });
  it("no devuelve nada cuando no hay movimientos de ese tipo", () => {
    expect(breakdown(rows, "ahorro")).toEqual([]);
  });
});

describe("agrupar porciones", () => {
  const many = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ name: `C${i + 1}`, total: 10, share: 1 / n }));
  it("muestra todas cuando son siete o menos", () => {
    const g = groupSlices(many(7));
    expect(g.shown).toHaveLength(7);
    expect(g.others).toBeNull();
  });
  it("deja las seis principales y suma el resto en Otras", () => {
    const g = groupSlices(many(10));
    expect(g.shown.map((s) => s.name)).toEqual(["C1", "C2", "C3", "C4", "C5", "C6"]);
    expect(g.rest).toHaveLength(4);
    expect(g.others?.total).toBe(40);
    expect(g.others?.share).toBeCloseTo(0.4);
  });
});
