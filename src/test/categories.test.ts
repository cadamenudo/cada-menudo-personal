import { describe, expect, it } from "vitest";
import {
  availableCategories,
  initialCategories,
  kinds,
  mapSubs,
  scheduled,
} from "../components/personal/categories";

describe("categorías", () => {
  it("tiene tres tipos: ingresos, gastos y ahorro", () => {
    expect(kinds).toEqual(["ingreso", "gasto", "ahorro"]);
    for (const kind of kinds) expect(initialCategories.some((c) => c.kind === kind)).toBe(true);
  });
  it("no ofrece al registrar una categoría apagada", () => {
    const off = initialCategories.map((c) =>
      c.id === "gasto/Alimentación" ? { ...c, active: false } : c,
    );
    const names = availableCategories(off, "gasto").map((c) => c.name);
    expect(names).not.toContain("Alimentación");
    expect(names).toContain("Casa");
  });
  it("no ofrece al registrar una subcategoría apagada", () => {
    const off = mapSubs(initialCategories, "gasto/Casa", (subs) =>
      subs.map((s) => (s.name === "Mantenimiento" ? { ...s, active: false } : s)),
    );
    const casa = availableCategories(off, "gasto").find((c) => c.name === "Casa");
    expect(casa?.subs.map((s) => s.name)).toEqual(["Hipoteca / Alquiler", "Servicios básicos"]);
  });
  it("lista como programadas solo las subcategorías con recurrencia", () => {
    const withPlan = mapSubs(initialCategories, "gasto/Casa", (subs) =>
      subs.map((s) =>
        s.name === "Hipoteca / Alquiler"
          ? { ...s, recurrence: "mensual" as const, amount: 900 }
          : s,
      ),
    );
    const gastos = scheduled(withPlan.filter((c) => c.kind === "gasto"));
    expect(gastos.map((r) => r.sub.name).sort()).toEqual(["Hipoteca / Alquiler", "Internet"]);
  });
});
