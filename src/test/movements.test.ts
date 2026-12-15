import { describe, expect, it } from "vitest";
import { groupByCategory } from "@/components/personal/movements";

describe("groupByCategory", () => {
  it("agrupa por categoría dentro de cada tipo y suma el total de cada grupo", () => {
    const groups = groupByCategory([
      { type: "gasto", category: "Casa", amount: 900 },
      { type: "ingreso", category: "Pago por trabajo", amount: 2800 },
      { type: "gasto", category: "Alimentación", amount: 82.1 },
      { type: "gasto", category: "Casa", amount: 62.2 },
    ]);
    expect(groups.map((g) => [g.kind, g.category, g.total, g.rows.length])).toEqual([
      ["ingreso", "Pago por trabajo", 2800, 1],
      ["gasto", "Alimentación", 82.1, 1],
      ["gasto", "Casa", 962.2, 2],
    ]);
  });
});
